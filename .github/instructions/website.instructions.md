---
description: "aksel.nav.no Next.js website: routers, examples/templates, Sanity data."
applyTo: "apps/website/**"
---

# Website (aksel.nav.no)

- Both routers are in use: `app/` (App Router, `cacheComponents: true` in `next.config.ts`) and `pages/` (examples, templates, legacy). Stay in the router already used nearby. Don't move routes between them.
- `reactCompiler: true` is enabled in `next.config.ts` — avoid manual `useMemo`/`useCallback` for memoization.
- In `app/`, dynamic data needs Suspense or `"use cache"`, following nearby code. Cache Components errors at build time are real failures.
- `pages/eksempler/**` and `pages/templates/**` are public code snippets. Use the `website-example` skill. Oxlint rules `aksel-local/{import-check,comment-check,args-check}` enforce their shape.
- Reuse `@/` utils and components nearby before adding abstractions, and URL-encode dynamic query parameters (`encodeURIComponent`).
- `apps/website/README.md` and example copy/descriptions are in Norwegian (bokmål) — avoid mixing English terms (e.g. `"single select"`) and check spelling.
- Examples/templates: `corepack yarn storybook:aksel` (no secrets). `corepack yarn dev` only for app behavior; it needs `SANITY_READ_NO_DRAFTS` and `NPM_AUTH_TOKEN`.
- Never run `update:*`, `backup` or other Sanity-writing scripts unless asked. They write to the CMS.
- Tests: `corepack yarn workspace website test`. Examples: `corepack yarn workspace aksel-sanity-sync validate:eksempler`.
