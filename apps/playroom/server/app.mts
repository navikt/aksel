import { readFileSync, readdirSync } from "node:fs";
import { type Server, createServer } from "node:http";
import path from "node:path";

type SandboxServerOptions = {
  /** Folder containing the static Playroom build. */
  root: string;
  /** Public origin, e.g. `https://aksel-sandbox.ansatt.nav.no`. HTTPS enables HSTS. */
  origin: string;
};

type StaticFile = { body: Buffer; headers: Record<string, string> };

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

/* Webpack output with a content hash in the file name never changes. */
const hashedAsset = /(^|\.)[0-9a-f]{16,}\.(js|png|svg)$/;

function basePolicy(https: boolean) {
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
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

/**
 * The renderer is the only page that evaluates user code, so it always runs in an
 * opaque origin. Connections and form submissions are blocked; selected
 * image, font and style sources are allowed.
 * WebKit does not match `'self'` in sandboxed documents, so the renderer must
 * allow its own scripts by explicit origin.
 */
function rendererPolicy(origin: string) {
  return [
    // Playroom shares the nav.no site with other Nav apps. To isolate user code,
    // keep both this CSP and the iframe in frame-host.html limited to allow-scripts.
    "sandbox allow-scripts",
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval'",
    `script-src-elem 'self' ${origin}/`,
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

/**
 * The build is small and immutable, so it is read once at startup.
 * Only files found here are ever served, which rules out path traversal.
 */
function loadFiles(root: string, origin: string) {
  // Derived from config, never from the request, so clients can't influence headers.
  const https = new URL(origin).protocol === "https:";

  const sharedHeaders = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Robots-Tag": "noindex, nofollow",
    ...(https && {
      "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
    }),
  };

  const files = new Map<string, StaticFile>();
  // Recursive to include `preview/index.html`. `utf8` makes the entries strings, not Buffers.
  for (const relativePath of readdirSync(root, {
    recursive: true,
    encoding: "utf8",
  })) {
    const filePath = path.join(root, relativePath);
    const fileName = path.basename(filePath);
    const contentType = contentTypes[path.extname(fileName)];
    // Skips directories and unknown file types, so nothing is served with a guessed type.
    if (!contentType) {
      continue;
    }

    // URL keys always use `/`, and `index.html` is served at its folder path (`/`, `/preview/`).
    const urlPath = `/${relativePath.split(path.sep).join("/")}`.replace(
      /(^|\/)index\.html$/,
      "$1",
    );
    // Headers are computed once per file, so each request is a single map lookup.
    files.set(urlPath, {
      body: readFileSync(filePath),
      headers: {
        ...sharedHeaders,
        "Content-Type": contentType,
        // Only the renderer runs user code, so only it gets the sandbox policy.
        "Content-Security-Policy":
          fileName === "frame.html"
            ? rendererPolicy(origin)
            : basePolicy(https),
        // HTML and unhashed files are revalidated so a new deploy shows up right away.
        "Cache-Control": hashedAsset.test(fileName)
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      },
    });
  }
  return files;
}

function createSandboxServer({ root, origin }: SandboxServerOptions): Server {
  const files = loadFiles(root, origin);

  return createServer((req, res) => {
    let url: URL;
    try {
      url = new URL(req.url ?? "/", origin);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const { pathname, search } = url;

    if (pathname === "/isalive" || pathname === "/isready") {
      res.writeHead(200).end("OK");
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    const file = files.get(pathname.replace(/(^|\/)index\.html$/, "$1"));
    if (file) {
      res.writeHead(200, file.headers).end(file.body);
      return;
    }

    // Playroom's relative asset paths only resolve with a trailing slash
    if (files.has(`${pathname}/`)) {
      res.writeHead(308, { Location: `${pathname}/${search}` }).end();
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
  });
}

export { createSandboxServer };
export type { SandboxServerOptions };
