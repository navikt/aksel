import {
  Counter,
  Gauge,
  Histogram,
  collectDefaultMetrics,
  register,
} from "prom-client";

collectDefaultMetrics({ register });

const clientBuckets = [
  "copilot",
  "vscode",
  "claude",
  "cursor",
  "windsurf",
  "codex",
  "inspector",
  "jetbrains",
  "zed",
  "opencode",
  "gemini",
  "unknown",
  "other",
] as const;

type ClientBucket = (typeof clientBuckets)[number];

const knownMcpMethodsList = [
  "initialize",
  "notifications/initialized",
  "ping",
  "tools/list",
  "tools/call",
  "resources/list",
  "resources/read",
  "resources/templates/list",
  "prompts/list",
  "prompts/get",
] as const;

const knownMcpMethods = new Set<string>(knownMcpMethodsList);

type McpMethod = (typeof knownMcpMethodsList)[number] | "other";

const httpRequestDurationSeconds = new Histogram({
  name: "aksel_mcp_requests_duration_seconds",
  help: "Duration of HTTP requests handled by aksel-mcp-server.",
  labelNames: ["route", "method", "status"] as const,
  registers: [register],
});

const httpRequestsTotal = new Counter({
  name: "aksel_mcp_requests_total",
  help: "Total HTTP requests handled by aksel-mcp-server.",
  labelNames: ["route", "method", "status"] as const,
  registers: [register],
});

const toolCallsTotal = new Counter({
  name: "aksel_mcp_tool_calls_total",
  help: "Total MCP tool calls handled by aksel-mcp-server.",
  labelNames: ["tool", "status"] as const,
  registers: [register],
});

const toolDurationSeconds = new Histogram({
  name: "aksel_mcp_tool_duration_seconds",
  help: "Duration of MCP tool calls handled by aksel-mcp-server.",
  labelNames: ["tool", "status"] as const,
  registers: [register],
});

const toolErrorsTotal = new Counter({
  name: "aksel_mcp_tool_errors_total",
  help: "Total MCP tool errors thrown by aksel-mcp-server.",
  labelNames: ["tool"] as const,
  registers: [register],
});

const resourceReadsTotal = new Counter({
  name: "aksel_mcp_resource_reads_total",
  help: "Total MCP resource reads handled by aksel-mcp-server.",
  labelNames: ["resource", "status"] as const,
  registers: [register],
});

const resourceDurationSeconds = new Histogram({
  name: "aksel_mcp_resource_duration_seconds",
  help: "Duration of MCP resource reads handled by aksel-mcp-server.",
  labelNames: ["resource", "status"] as const,
  registers: [register],
});

const mcpMethodsTotal = new Counter({
  name: "aksel_mcp_methods_total",
  help: "Total MCP JSON-RPC methods received by aksel-mcp-server.",
  labelNames: ["method"] as const,
  registers: [register],
});

const sessionsInitializedTotal = new Counter({
  name: "aksel_mcp_sessions_initialized_total",
  help: "Total MCP sessions initialized, grouped by normalized client.",
  labelNames: ["client"] as const,
  registers: [register],
});

const cacheHitsTotal = new Counter({
  name: "aksel_mcp_cache_hits_total",
  help: "Total cache hits in aksel-mcp-server.",
  labelNames: ["cache"] as const,
  registers: [register],
});

const cacheMissesTotal = new Counter({
  name: "aksel_mcp_cache_misses_total",
  help: "Total cache misses in aksel-mcp-server.",
  labelNames: ["cache"] as const,
  registers: [register],
});

const serverUp = new Gauge({
  name: "aksel_mcp_up",
  help: "Whether aksel-mcp-server is running.",
  registers: [register],
});

serverUp.set(1);

/* Pre-create bounded label series at 0 so Prometheus increase() counts the first event after a pod restart. */
for (const client of clientBuckets) {
  sessionsInitializedTotal.inc({ client }, 0);
}

for (const method of [...knownMcpMethodsList, "other"] as const) {
  mcpMethodsTotal.inc({ method }, 0);
}

/* Order matters: check specific IDE-hosted clients (copilot, cursor) before generic vscode. */
const clientMatchers: ReadonlyArray<[ClientBucket, RegExp]> = [
  ["copilot", /copilot/],
  ["cursor", /cursor/],
  ["claude", /claude/],
  ["windsurf", /windsurf|codeium/],
  ["codex", /codex|openai/],
  ["inspector", /inspector/],
  ["jetbrains", /jetbrains|intellij|webstorm|\bidea\b/],
  ["zed", /\bzed\b/],
  ["opencode", /opencode/],
  ["gemini", /gemini/],
  ["vscode", /vscode|visual studio code/],
];

function normalizeClientBucket(
  clientName?: string | null,
  userAgent?: string | null,
): ClientBucket {
  const candidate = (
    clientName?.trim() ||
    userAgent?.trim() ||
    ""
  ).toLowerCase();

  if (!candidate) {
    return "unknown";
  }

  for (const [bucket, pattern] of clientMatchers) {
    if (pattern.test(candidate)) {
      return bucket;
    }
  }

  return "other";
}

/* Raw paths are caller-controlled, so every unknown URL would otherwise create a new series. */
function normalizeRoute(path: string): "/mcp" | "other" {
  /* Express also routes "/MCP" and "/mcp/" to the MCP handler. */
  return /^\/mcp\/?$/i.test(path) ? "/mcp" : "other";
}

function normalizeMcpMethod(method: unknown): McpMethod {
  if (typeof method === "string" && knownMcpMethods.has(method)) {
    return method as McpMethod;
  }

  return "other";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractMcpMethods(body: unknown): McpMethod[] {
  const messages = Array.isArray(body) ? body : [body];
  const methods: McpMethod[] = [];

  for (const message of messages) {
    if (!isRecord(message) || typeof message.method !== "string") {
      continue;
    }

    methods.push(normalizeMcpMethod(message.method));
  }

  return methods;
}

function recordHttpRequest(
  route: string,
  method: string,
  status: number,
  durationSeconds: number,
) {
  const labels = {
    route,
    method,
    status: String(status),
  };

  httpRequestsTotal.inc(labels);
  httpRequestDurationSeconds.observe(labels, durationSeconds);
}

function recordToolCall(
  tool: string,
  status: "ok" | "rejected" | "error",
  durationSeconds: number,
) {
  const labels = { tool, status };

  toolCallsTotal.inc(labels);
  toolDurationSeconds.observe(labels, durationSeconds);

  if (status === "error") {
    toolErrorsTotal.inc({ tool });
  }
}

function recordResourceRead(
  resource: string,
  status: "ok" | "error",
  durationSeconds: number,
) {
  const labels = { resource, status };

  resourceReadsTotal.inc(labels);
  resourceDurationSeconds.observe(labels, durationSeconds);
}

function recordMcpMethod(method: McpMethod) {
  mcpMethodsTotal.inc({ method });
}

function recordSessionInitialized(client: ClientBucket) {
  sessionsInitializedTotal.inc({ client });
}

function recordCacheHit(cache: string) {
  cacheHitsTotal.inc({ cache });
}

function recordCacheMiss(cache: string) {
  cacheMissesTotal.inc({ cache });
}

export {
  cacheHitsTotal,
  cacheMissesTotal,
  extractMcpMethods,
  httpRequestDurationSeconds,
  httpRequestsTotal,
  mcpMethodsTotal,
  normalizeClientBucket,
  normalizeMcpMethod,
  normalizeRoute,
  recordCacheHit,
  recordCacheMiss,
  recordHttpRequest,
  recordMcpMethod,
  recordResourceRead,
  recordSessionInitialized,
  recordToolCall,
  register,
  resourceDurationSeconds,
  resourceReadsTotal,
  serverUp,
  sessionsInitializedTotal,
  toolCallsTotal,
  toolDurationSeconds,
  toolErrorsTotal,
};
export type { ClientBucket, McpMethod };
