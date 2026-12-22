import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { beforeEach, describe, expect, test } from "vitest";
import { setupResources } from "../resources/resources.js";
import {
  extractMcpMethods,
  normalizeClientBucket,
  normalizeMcpMethod,
  normalizeRoute,
  register,
  resourceReadsTotal,
} from "./metrics.js";

beforeEach(() => {
  register.resetMetrics();
});

describe("metrics helpers", () => {
  describe("normalizeClientBucket", () => {
    test.each([
      ["github-copilot-cli", undefined, "copilot"],
      ["GitHub Copilot in VS Code", undefined, "copilot"],
      ["cursor-vscode", undefined, "cursor"],
      ["Visual Studio Code", undefined, "vscode"],
      ["claude-code", undefined, "claude"],
      ["Windsurf", undefined, "windsurf"],
      ["codex-cli", undefined, "codex"],
      ["mcp-inspector", undefined, "inspector"],
      ["JetBrains IntelliJ IDEA", undefined, "jetbrains"],
      ["Zed", undefined, "zed"],
      ["opencode", undefined, "opencode"],
      ["gemini-cli-mcp-client", undefined, "gemini"],
      [undefined, "GitHubCopilot/1.0", "copilot"],
      ["custom-internal-agent", undefined, "other"],
      ["   ", "", "unknown"],
      [null, null, "unknown"],
    ])(
      "maps clientName=%j userAgent=%j to %s",
      (clientName, userAgent, expected) => {
        expect(normalizeClientBucket(clientName, userAgent)).toBe(expected);
      },
    );
  });

  test.each([
    ["/mcp", "/mcp"],
    ["/MCP/", "/mcp"],
    ["/mcp/extra", "other"],
    ["/wp-admin", "other"],
  ])("normalizeRoute maps %s to %s", (path, expected) => {
    expect(normalizeRoute(path)).toBe(expected);
  });

  describe("normalizeMcpMethod", () => {
    test("keeps known MCP methods and buckets unknown values to other", () => {
      expect(normalizeMcpMethod("initialize")).toBe("initialize");
      expect(normalizeMcpMethod("tools/call")).toBe("tools/call");
      expect(normalizeMcpMethod("resources/read")).toBe("resources/read");
      expect(normalizeMcpMethod("custom/forged-method")).toBe("other");
      expect(normalizeMcpMethod(123)).toBe("other");
    });
  });

  describe("extractMcpMethods", () => {
    test("extracts normalized methods from single and batched JSON-RPC bodies", () => {
      expect(
        extractMcpMethods({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {},
        }),
      ).toEqual(["initialize"]);

      expect(
        extractMcpMethods([
          { jsonrpc: "2.0", id: 1, method: "tools/list" },
          { jsonrpc: "2.0", id: 2, method: "bogus/method" },
          null,
          "not-an-object",
        ]),
      ).toEqual(["tools/list", "other"]);
    });
  });

  test("records resource reads via setupResources", async () => {
    const server = new McpServer({ name: "aksel-mcp-test", version: "1.0.0" });
    setupResources(server);

    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "test-client", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);

    try {
      await client.readResource({ uri: "aksel-tokens://catalog" });

      const { values } = await resourceReadsTotal.get();
      const match = values.find(
        (entry) =>
          entry.labels.resource === "aksel-tokens://catalog" &&
          entry.labels.status === "ok",
      );
      expect(match?.value).toBe(1);
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });
});
