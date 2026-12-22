#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { performance } from "node:perf_hooks";
import pkg from "../package.json" with { type: "json" };
import { logError, logInfo, logWarn } from "./helpers/log.js";
import {
  extractMcpMethods,
  normalizeClientBucket,
  normalizeRoute,
  recordHttpRequest,
  recordMcpMethod,
  recordSessionInitialized,
  register,
} from "./helpers/metrics.js";
import { setupPrompts } from "./prompts/prompts.js";
import { setupResources } from "./resources/resources.js";
import { setupTools } from "./tools/tools.js";

const app = express();

const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = isProduction
  ? new Set(["https://aksel-mcp.nav.no"])
  : new Set(["https://aksel-mcp.nav.no", "http://localhost:8080"]);

/**
 * Middleware to record HTTP requests, excluding health and metrics endpoints.
 */
app.use((req, res, next) => {
  if (["/isalive", "/isready", "/metrics"].includes(req.path)) {
    next();
    return;
  }

  const started = performance.now();
  res.once("finish", () => {
    recordHttpRequest(
      normalizeRoute(req.path),
      req.method,
      res.statusCode,
      (performance.now() - started) / 1000,
    );
  });

  next();
});

/**
 * MCP JSON-RPC requests are small. A low limit keeps oversized payloads from reaching the tools.
 * Registered after the metrics middleware so rejected payloads (400/413) are counted.
 */
app.use(express.json({ limit: "64kb" }));

/* Nais liveness and readiness probes */
app.get("/isalive", (_req, res) => {
  res.status(200).json({ ok: true });
});

/* Nais liveness and readiness probes */
app.get("/isready", (_req, res) => {
  res.status(200).json({ ok: true });
});

/* Nais metrics endpoint */
app.get("/metrics", async (_req, res) => {
  res.setHeader("Content-Type", register.contentType);
  res.status(200).send(await register.metrics());
});

app.all("/mcp", async (req, res) => {
  if (req.method !== "POST") {
    logWarn("Rejected MCP request with unsupported method", {
      method: req.method,
      path: req.path,
    });
    res.setHeader("Allow", "POST");
    res.sendStatus(405);
    return;
  }

  /**
   * Servers MUST validate the Origin header on all incoming connections to prevent DNS rebinding attacks
   * https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#security-warning
   */
  const origin = req.headers.origin;

  /* Non-browser MCP clients often omit Origin, so only reject explicit mismatches. */
  if (origin && !allowedOrigins.has(origin.toLowerCase())) {
    logWarn("Rejected MCP request with disallowed origin", {
      origin: origin ?? null,
      path: req.path,
    });
    res.sendStatus(403);
    return;
  }

  for (const method of extractMcpMethods(req.body)) {
    recordMcpMethod(method);
  }

  try {
    const transport = new StreamableHTTPServerTransport({
      /* Server is stateless */
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    res.on("close", () => {
      void transport.close();
    });

    const server = new McpServer({
      name: "aksel-mcp",
      version: pkg.version,
    });

    setupPrompts(server);
    setupResources(server);
    setupTools(server);

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);

    /* Only count handshakes accepted by the SDK; invalid initialize returns HTTP 200 with a JSON-RPC error. */
    const clientVersion = server.server.getClientVersion();
    if (clientVersion && res.statusCode < 400) {
      const userAgent = req.headers["user-agent"];
      const client = normalizeClientBucket(clientVersion.name, userAgent);
      recordSessionInitialized(client);

      /* Logged instead of used as a label, since the values are caller-controlled and unbounded. */
      if (client === "other") {
        logInfo("Unrecognized MCP client", {
          clientName: clientVersion.name.slice(0, 100),
          userAgent: userAgent?.slice(0, 200),
        });
      }
    }
  } catch (error) {
    logError("MCP request failed", {
      path: req.path,
      method: req.method,
      error: error instanceof Error ? error.message : String(error),
    });
    if (!res.headersSent) {
      res.sendStatus(500);
    }
  }
});

const port = Number(process.env.PORT ?? 8080);

const httpServer = app.listen(port, () => {
  logInfo("Aksel MCP server listening", { port });
});

function shutdown() {
  httpServer.close(() => {
    logInfo("Aksel MCP server shutting down");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
