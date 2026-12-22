import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { logError } from "../helpers/log.js";
import {
  recordToolCall,
  toolCallsTotal,
  toolErrorsTotal,
} from "../helpers/metrics.js";
import { ToolFailure } from "../helpers/tool-failure.js";
import type { McpTool } from "../types.js";
import { findDocsTool } from "./find-docs.js";
import { findIconsTool } from "./find-icons.js";
import { getComponentInfoTool } from "./get-component-info.js";
import { getDocTool } from "./get-doc.js";
import { getTokenDetailsTool } from "./get-token-details.js";

const tools: McpTool<any>[] = [
  findDocsTool,
  getDocTool,
  getTokenDetailsTool,
  findIconsTool,
  getComponentInfoTool,
];

/* Pre-create series at 0 so Prometheus increase() counts the first event after a pod restart. */
for (const { name } of tools) {
  for (const status of ["ok", "rejected", "error"] as const) {
    toolCallsTotal.inc({ tool: name, status }, 0);
  }
  toolErrorsTotal.inc({ tool: name }, 0);
}

function setupTools(server: McpServer) {
  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: { readOnlyHint: true },
      },
      async (args: { [K in keyof typeof tool.inputSchema]: any }) => {
        const started = performance.now();

        try {
          const result = await tool.callback(args);
          recordToolCall(tool.name, "ok", (performance.now() - started) / 1000);

          return {
            content: [
              {
                type: "text" as const,
                text: result,
              },
            ],
          };
        } catch (error) {
          if (error instanceof ToolFailure) {
            recordToolCall(
              tool.name,
              error.status,
              (performance.now() - started) / 1000,
            );

            return {
              content: [{ type: "text" as const, text: error.response }],
            };
          }

          recordToolCall(
            tool.name,
            "error",
            (performance.now() - started) / 1000,
          );
          logError("Tool execution failed", {
            tool: tool.name,
            error: error instanceof Error ? error.message : String(error),
          });
          throw error;
        }
      },
    );
  }
}

export { setupTools };
