import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { createServer } from "node:http";
import path from "node:path";

type SandboxServerOptions = {
  /** Folder containing the static Playroom build. */
  root: string;
  /** Enables HSTS and `upgrade-insecure-requests`. */
  production: boolean;
};

type LogLevel = "info" | "error";

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

/* Webpack output with a content hash in the file name never changes. */
const hashedAsset = /(^|\.)[0-9a-f]{16,}\.(js|png|svg)$/;
/* Strict pattern so the Host header cannot inject CSP directives. */
const validHost = /^[a-zA-Z0-9.-]+(?::\d+)?$/;
const probePaths = new Set(["/isalive", "/isready", "/metrics"]);

function log(level: LogLevel, message: string, details?: object) {
  const line = JSON.stringify({ level, message, ...details });
  if (level === "error") {
    console.error(line);
  } else {
    console.info(line);
  }
}

function basePolicy(production: boolean) {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://cdn.nav.no",
    "font-src 'self' data: https://cdn.nav.no https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://cdn.nav.no",
    "connect-src 'self'",
    "frame-src 'self'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(production ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

/**
 * The renderer is the only page that evaluates user code, so it always runs in an
 * opaque origin without network access, even when opened directly.
 * WebKit does not match `'self'` in sandboxed documents, so the renderer must
 * allow its own scripts by explicit origin.
 */
function rendererPolicy(host: string | undefined, production: boolean) {
  const scriptSources = ["'self'"];
  if (host && validHost.test(host)) {
    scriptSources.push(`https://${host}/`);
    if (!production) {
      scriptSources.push(`http://${host}/`);
    }
  }

  return [
    "sandbox allow-scripts",
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval'",
    `script-src-elem ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://cdn.nav.no",
    "font-src 'self' data: https://cdn.nav.no",
    "img-src 'self' data: blob: https://cdn.nav.no",
    "connect-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
}

function securityHeaders(production: boolean) {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Robots-Tag": "noindex, nofollow",
    ...(production && {
      "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
    }),
  };
}

function sendText(res: ServerResponse, status: number, body: string) {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

async function findFile(filePath: string) {
  const stats = await stat(filePath).catch(() => null);
  if (stats?.isDirectory()) {
    return { isDirectory: true, size: 0 };
  }
  return stats?.isFile() ? { isDirectory: false, size: stats.size } : null;
}

function createSandboxServer({
  root,
  production,
}: SandboxServerOptions): Server {
  const rootDir = path.resolve(root);
  const requestCounts = new Map<number, number>();

  function metrics() {
    const lines = [
      "# HELP aksel_sandbox_http_requests_total Total HTTP requests handled by aksel-sandbox.",
      "# TYPE aksel_sandbox_http_requests_total counter",
    ];
    for (const [status, count] of requestCounts) {
      lines.push(
        `aksel_sandbox_http_requests_total{status="${status}"} ${count}`,
      );
    }
    return `${lines.join("\n")}\n`;
  }

  async function handleRequest(req: IncomingMessage, res: ServerResponse) {
    for (const [key, value] of Object.entries(securityHeaders(production))) {
      res.setHeader(key, value);
    }
    res.setHeader("Content-Security-Policy", basePolicy(production));

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      sendText(res, 405, "Method not allowed");
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");

    if (url.pathname === "/isalive" || url.pathname === "/isready") {
      sendText(res, 200, "OK");
      return;
    }

    if (url.pathname === "/metrics") {
      res.writeHead(200, {
        "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(metrics());
      return;
    }

    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      sendText(res, 400, "Bad request");
      return;
    }

    let filePath = path.join(rootDir, pathname);
    if (
      pathname.includes("\0") ||
      (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep))
    ) {
      sendText(res, 404, "Not found");
      return;
    }

    let file = await findFile(filePath);

    if (file?.isDirectory) {
      if (!pathname.endsWith("/")) {
        // Relative asset paths in Playroom's HTML only resolve with a trailing slash
        res.writeHead(308, {
          Location: `${path.posix.normalize(url.pathname)}/${url.search}`,
        });
        res.end();
        return;
      }
      filePath = path.join(filePath, "index.html");
      file = await findFile(filePath);
    }

    if (!file || file.isDirectory) {
      sendText(res, 404, "Not found");
      return;
    }

    const fileName = path.basename(filePath);
    if (fileName === "frame.html") {
      res.setHeader(
        "Content-Security-Policy",
        rendererPolicy(req.headers.host, production),
      );
    }

    res.writeHead(200, {
      "Content-Type":
        contentTypes[path.extname(filePath)] ?? "application/octet-stream",
      "Content-Length": file.size,
      "Cache-Control": hashedAsset.test(fileName)
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    createReadStream(filePath)
      .on("error", (error) => {
        log("error", "Failed to stream file", { error: error.message });
        res.destroy(error);
      })
      .pipe(res);
  }

  return createServer((req, res) => {
    res.once("finish", () => {
      if (!probePaths.has(req.url ?? "")) {
        requestCounts.set(
          res.statusCode,
          (requestCounts.get(res.statusCode) ?? 0) + 1,
        );
      }
    });

    handleRequest(req, res).catch((error: unknown) => {
      log("error", "Request failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      if (res.headersSent) {
        res.destroy();
      } else {
        sendText(res, 500, "Internal server error");
      }
    });
  });
}

export { createSandboxServer, log };
export type { SandboxServerOptions };
