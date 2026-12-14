# playroom

https://github.com/seek-oss/playroom

Aksel Sandbox: a code sandbox for Aksel components, deployed as a standalone Nais app to https://aksel-sandbox.ansatt.nav.no.

It runs on its own origin so user-written examples never share an origin with aksel.nav.no. `frame.html` (the renderer that evaluates code) is additionally served with a CSP `sandbox` policy, so examples run in an opaque origin without network access.

## Structure

- `playroom.config.ts`, `src/` - Playroom setup, components, snippets and themes
- `public/` - static files copied into `dist` after `playroom build` (frame host, robots.txt)
- `server/` - zero-dependency Node.js server for `dist`, with security headers and Nais probes (`/isalive`, `/isready`). `SANDBOX_ORIGIN` sets the public origin (default `http://localhost:<PORT>`). Node runs the `.mts` files directly (type stripping)
- `e2e/` - Playwright tests against the built app
- `Dockerfile`, `.nais/app.yaml` - Nais app `aksel-sandbox` in prod-gcp

## Commands

```bash
corepack yarn workspace aksel-playroom start     # Playroom dev server on :9000 (without frame-host isolation)
corepack yarn workspace aksel-playroom build     # Static build to dist/
corepack yarn workspace aksel-playroom serve     # Serve dist/ on :8080
corepack yarn workspace aksel-playroom test      # Server unit tests + type-check
corepack yarn workspace aksel-playroom test:e2e  # Playwright against dist/ (run build first)
```

## Deploy

`.github/workflows/deploy-sandbox.yml` tests and deploys on pushes to `main` that touch `apps/playroom/**`. Package releases bump `@navikt/*` versions in `package.json`, so every release also redeploys the sandbox.
