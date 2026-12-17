import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { performance } from "node:perf_hooks";
import { logError } from "../helpers/log.js";
import { recordResourceRead } from "../helpers/metrics.js";
import type { McpResource } from "../types.js";
import { docsIndexResource } from "./docs-index.js";
import { iconsCatalogResource } from "./icons-catalog.js";
import { migrationsCatalogResource } from "./migrations-catalog.js";
import { tokensCatalogResource } from "./tokens-catalog.js";

const resources: McpResource[] = [
  docsIndexResource,
  tokensCatalogResource,
  iconsCatalogResource,
  migrationsCatalogResource,
];

function setupResources(server: McpServer) {
  for (const resource of resources) {
    server.registerResource(
      resource.name,
      resource.uri,
      { description: resource.description, mimeType: resource.mimeType },
      async (uri) => {
        const started = performance.now();

        try {
          const { isError, ...result } = await resource.callback(uri);
          recordResourceRead(
            resource.uri,
            isError ? "error" : "ok",
            (performance.now() - started) / 1000,
          );
          return result;
        } catch (error) {
          recordResourceRead(
            resource.uri,
            "error",
            (performance.now() - started) / 1000,
          );
          logError("Resource read failed", {
            resource: resource.uri,
            error: error instanceof Error ? error.message : String(error),
          });
          throw error;
        }
      },
    );
  }
}

export { setupResources };
