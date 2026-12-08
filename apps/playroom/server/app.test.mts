import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import { request } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createSandboxServer } from "./app.mts";

let tempDir: string;
let server: Server;
let port: number;

function fetchRaw(
  urlPath: string,
  options: { method?: string; host?: string } = {},
) {
  return new Promise<{
    status: number;
    headers: Record<string, string | string[] | undefined>;
    body: string;
  }>((resolve, reject) => {
    const req = request(
      {
        port,
        path: urlPath,
        method: options.method ?? "GET",
        headers: options.host ? { host: options.host } : undefined,
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () =>
          resolve({ status: res.statusCode ?? 0, headers: res.headers, body }),
        );
      },
    );
    req.on("error", reject);
    req.end();
  });
}

beforeAll(async () => {
  tempDir = mkdtempSync(path.join(tmpdir(), "aksel-sandbox-"));
  const root = path.join(tempDir, "dist");
  mkdirSync(path.join(root, "preview"), { recursive: true });
  writeFileSync(path.join(root, "index.html"), "editor");
  writeFileSync(path.join(root, "frame.html"), "renderer");
  writeFileSync(path.join(root, "preview", "index.html"), "preview");
  writeFileSync(path.join(root, "index.0123456789abcdef0123.js"), "js");
  writeFileSync(path.join(tempDir, "secret.txt"), "secret");

  server = createSandboxServer({ root, production: false });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  port = (server.address() as AddressInfo).port;
});

afterAll(() => {
  server.close();
  rmSync(tempDir, { recursive: true, force: true });
});

describe("Sandbox server", () => {
  test("serves the editor with the base CSP and revalidation", async () => {
    const res = await fetchRaw("/?code=abc");
    expect(res.status).toBe(200);
    expect(res.body).toBe("editor");
    expect(res.headers["content-type"]).toBe("text/html; charset=utf-8");
    expect(res.headers["cache-control"]).toBe("no-cache");
    expect(res.headers["content-security-policy"]).toContain(
      "script-src 'self';",
    );
    expect(res.headers["content-security-policy"]).not.toContain("sandbox");
    expect(res.headers["x-robots-tag"]).toBe("noindex, nofollow");
  });

  test("caches hashed assets forever", async () => {
    const res = await fetchRaw("/index.0123456789abcdef0123.js");
    expect(res.headers["cache-control"]).toBe(
      "public, max-age=31536000, immutable",
    );
  });

  test("redirects directories to a trailing slash and keeps the query", async () => {
    const res = await fetchRaw("/preview?code=abc");
    expect(res.status).toBe(308);
    expect(res.headers.location).toBe("/preview/?code=abc");

    expect((await fetchRaw("/preview/?code=abc")).body).toBe("preview");
  });

  test("does not redirect protocol-relative paths off-origin", async () => {
    const res = await fetchRaw("/a/..//preview");
    expect(res.headers.location).toBe("/preview/");
  });

  test("isolates the renderer and allows its own origin for WebKit", async () => {
    const res = await fetchRaw("/frame.html", { host: "localhost:1234" });
    const csp = res.headers["content-security-policy"];
    expect(csp).toContain("sandbox allow-scripts");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain(
      "script-src-elem 'self' https://localhost:1234/ http://localhost:1234/;",
    );
  });

  test("ignores a Host header that could inject CSP directives", async () => {
    const res = await fetchRaw("/frame.html", { host: "evil.com;script-src" });
    expect(res.headers["content-security-policy"]).toContain(
      "script-src-elem 'self';",
    );
  });

  test.each(["/../secret.txt", "/%2e%2e/secret.txt", "/..%2fsecret.txt"])(
    "blocks path traversal: %s",
    async (urlPath) => {
      const res = await fetchRaw(urlPath);
      expect(res.status).toBe(404);
      expect(res.body).not.toContain("secret");
    },
  );

  test("only allows GET and HEAD", async () => {
    const head = await fetchRaw("/", { method: "HEAD" });
    expect(head.status).toBe(200);
    expect(head.body).toBe("");

    const post = await fetchRaw("/", { method: "POST" });
    expect(post.status).toBe(405);
    expect(post.headers.allow).toBe("GET, HEAD");
  });

  test("exposes probes and request metrics", async () => {
    expect((await fetchRaw("/isalive")).status).toBe(200);
    expect((await fetchRaw("/isready")).status).toBe(200);

    await fetchRaw("/missing.js");
    const metrics = await fetchRaw("/metrics");
    expect(metrics.body).toContain(
      'aksel_sandbox_http_requests_total{status="404"}',
    );
    expect(metrics.body).not.toContain("isalive");
  });
});
