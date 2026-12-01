import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";
import path from "node:path";

const useCdn = process.env.USE_CDN_ASSETS === "true";
const isProduction = process.env.PRODUCTION === "true";
/**
 * WebKit does not match `'self'` in iframes with a `sandbox` attribute, so the
 * renderer must allow its own `/sandbox/` scripts explicitly. `:host` is the raw
 * Host header (including port), captured in the `/sandbox/frame.html` rule below.
 */
const rendererScripts =
  "script-src-elem 'self' http://:host/sandbox/ https://:host/sandbox/;";
const rendererPolicy =
  "sandbox allow-scripts; script-src 'self' 'unsafe-eval'; connect-src 'none'; frame-src 'none'; form-action 'none'";

const cdnUrl = "https://cdn.nav.no";
const dekoratorUrl = "https://www.nav.no";
const tempChromaticRedirect =
  "https://main--66b4b3beb91603ed0ab5c45e.chromatic.com";

const cspHeader = `
    default-src 'self' 'unsafe-inline' ${cdnUrl};
    script-src 'self' 'unsafe-eval' 'unsafe-inline' ${dekoratorUrl} ${cdnUrl} https://core.sanity-cdn.com;
    font-src 'self' ${cdnUrl} data:;
    style-src 'self' 'unsafe-inline' ${dekoratorUrl} ${cdnUrl} https://cdn.jsdelivr.net;
    object-src 'none';
    base-uri 'self';
    form-action 'self' https://codesandbox.io/api/v1/sandboxes/define;
    frame-ancestors 'self' localhost:3000 https://*.sanity.io;
    frame-src 'self' localhost:3000 http://localhost:3000 https://localhost:3000 https://aksel.ansatt.dev.nav.no;
    media-src 'self' ${cdnUrl} cdn.sanity.io;
    img-src 'self' blob: data: cdn.sanity.io ${dekoratorUrl} https://avatars.githubusercontent.com data: ${cdnUrl};
    connect-src 'self' ${dekoratorUrl} ${cdnUrl} ${tempChromaticRedirect} https://raw.githubusercontent.com/navikt/ https://hnbe3yhs.apicdn.sanity.io wss://hnbe3yhs.api.sanity.io cdn.sanity.io https://sanity-cdn.com *.api.sanity.io https://reops-event-proxy.ekstern.dev.nav.no https://reops-event-proxy.nav.no https://login.nav.no https://main--66b4b3beb91603ed0ab5c45e.chromatic.com;
    ${isProduction ? "upgrade-insecure-requests;" : ""}
`.replace(/\n/g, "");

const securityHeaders = [
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "no-referrer-when-downgrade",
  },
  {
    key: "Access-Control-Allow-Origin",
    value: "*",
  },
  {
    key: "Content-Security-Policy",
    value: cspHeader,
  },
];

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  cacheComponents: true,

  cacheLife: { default: sanity },
  transpilePackages: ["@navikt/ds-tokens"],
  /**
   * @important: These are always included in JS-bundle!
   * Only use for public runtime config that is not sensitive
   */
  env: {
    UMAMI_TRACKING_ID: isProduction
      ? "fb69e1e9-1bd3-4fd9-b700-9d035cbf44e1"
      : "7b9fb2cd-40f4-4a30-b208-5b4dba026b57",
    PRODUCTION: isProduction ? "true" : "false",
  },

  assetPrefix: useCdn ? "https://cdn.nav.no/designsystem/website" : undefined,
  headers: async () => {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/sandbox/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `${cspHeader}, script-src 'self'`,
          },
        ],
      },
      {
        // Only the renderer evaluates examples. Isolate it even when opened directly.
        source: "/sandbox/frame.html",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `${cspHeader}, ${rendererPolicy}`,
          },
        ],
      },
      {
        // Overrides the rule above for valid hosts. The strict pattern keeps the Host header from injecting CSP directives.
        source: "/sandbox/frame.html",
        has: [
          {
            type: "header",
            key: "host",
            value: "(?<host>[a-zA-Z0-9.-]+(?::\\d+)?)",
          },
        ],
        headers: [
          {
            key: "Content-Security-Policy",
            value: `${cspHeader}${rendererScripts}, ${rendererScripts}${rendererPolicy}`,
          },
        ],
      },
    ];
  },
  redirects: async () => {
    return [
      {
        source: "/studio",
        destination: "/admin",
        permanent: true,
      },
      {
        source: "/storybook",
        destination: "https://main--66b4b3beb91603ed0ab5c45e.chromatic.com/",
        permanent: false,
      },
      {
        source: "/prinsipper",
        destination: "/",
        permanent: false,
      },
      {
        source: "/preview/:slug*",
        destination: "/admin/presentation?preview=/:slug*",
        permanent: false,
      },
      {
        source: "/ikoner",
        destination: "/komponenter/ikoner",
        permanent: true,
      },
      {
        source: "/ikoner/:slug*",
        destination: "/komponenter/ikoner",
        permanent: true,
      },
      {
        source: "/grunnleggende",
        destination: "/designsystemet",
        permanent: false,
      },
      {
        source: "/komponenter",
        destination: "/designsystemet",
        permanent: false,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "design.nav.no",
          },
        ],
        permanent: false,
        destination: "https://aksel.nav.no/:path*",
      },
    ];
  },

  images: {
    unoptimized: true,
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],

    dangerouslyAllowSVG: true,
    qualities: [75, 100],
  },
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  experimental: {
    turbopackRustReactCompiler: true,
    optimizePackageImports: [
      "@navikt/ds-react",
      "@navikt/aksel-icons",
      "sanity",
    ],
    largePageDataBytes: 128 * 2000,
    turbopackFileSystemCacheForDev: true,
    /*
     * Next writes the prerender cache to `.next/server/app`, which lives in the image
     * and is read-only in nais. Only `.next/cache` is mounted writable, so on-demand
     * renders fail with ENOENT on mkdir. Disabling this keeps them in memory instead.
     * Prerendered pages are still read from disk.
     */
    isrFlushToDisk: false,
  },
  reactCompiler: true,

  serverExternalPackages: ["@navikt/next-logger", "next-logger", "pino"],
};

module.exports = nextConfig;
