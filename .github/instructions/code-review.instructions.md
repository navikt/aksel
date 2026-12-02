---
description: "GitHub Copilot Code Review calibration for Aksel PRs."
applyTo: "**"
excludeAgent: "cloud-agent"
---

# Aksel PR review

Skip nits caught by Oxlint, Stylelint, Prettier, or TypeScript.

## Noise suppression

- **Consolidate repeated findings:** Leave one comment listing all affected locations instead of repeating per file/line.
- **No synthetic test demands:** Don't request browser/Chromatic tests for CSS-only `@media print`, `forced-colors`, spacing/layout tweaks, type-only refactors, or static docs stories without a concrete regression risk. Focus test feedback on stateful, keyboard, focus, or logic behavior; new `play` stories in `*.tests.stories.tsx` with meta `skip-test` lacking story-level `!skip-test`; `skip-test` without a reason; and new visual variants missing from `renderStoriesForChromatic` or inheriting `chromatic: { disable: true }`.
- **Internal, preview, and ignored boundaries:**
  - Never request a changeset when only `.changeset/config.json` `ignore` packages change (website, sanity-studio, playroom, mcp, tooling).
  - `utils/components/*` (`Listbox`, `DismissableLayer`, `FocusBoundary`) are internal: request a changeset only if a published component's consumer behavior changed, naming that component.
  - Preview/unpublished components (`src/preview.ts`, `*-preview.css`) use `patch`/`minor`, never `major`, with no compatibility fallbacks.
- **No speculative races:** Skip unlikely concurrency or theoretical edge cases in low-traffic/internal code without a realistic failure path.

## High-signal checks

- **Sanity Studio & Website:** Dev Studio (`development` dataset) must not leak prod URLs or trigger external side effects (Slack). Website API routes called from Studio must enforce admin/group auth, not just any authenticated user.
- **Metadata (`*.meta.ts`) & exports:** Map `*.meta.ts` values to imported identifiers (`"DataGrid.Pagination": DataGridPagination`), never property access (`DataGrid.Pagination`), which `parse-meta.ts` skips; restructures must not drop entries. New components go in `src/preview.ts` + `./PREVIEW/<Name>`; promotion drops `/PREVIEW` in examples.
- **Changesets & copy:** Changesets must be English, consumer-facing, bumped right (`minor` for new features/props/sizes, `patch` for fixes), without redundant prefixes (`Tailwind:` under `@navikt/ds-tailwind`). `ds-react` UI strings use `useI18n`; website examples, templates, and `desc` are Norwegian.
- **Over-engineering & memoization:** Flag TS-redundant guards, unneeded `try/catch`, `Object.freeze` on internal arrays, unneeded generics, and avoidable `as` casts (especially `as XComponent` on compound components, breaking `docgen:meta`). Keep guards/`try/catch` at runtime boundaries (JSON/URL parsing, `fetch`/Sanity, storage, clipboard, nullable/throwing DOM APIs). Flag manual `useMemo`/`useCallback` in `aksel.nav.no/website/` (`reactCompiler: true`). In `ds-react`, new contexts use `createStrictContext()` (memoizes the provider value)—don't flag `useMemo`/`useCallback` passed as a Provider field, hook dep, or memoized child prop.
- **Dead CSS & wrappers:** Flag CSS only when demonstrably no-op (already set by the same/inherited rule or element default, or ineffective like `z-index` without positioning). In `aksel.nav.no/website/pages/{eksempler,templates}/**`, flag wrappers (`VStack`, `HStack`, `<div>`, `<span>`) only when a child prop (`spacing`, `align="start"`) yields the same layout.
- **Aksel patterns:** In new website/Studio UI, prefer `Dialog` over `Modal` (never flag `Modal` source, stories, or examples). Prefer `createStrictContext()`, `data-*` over `tagName` checks, and `DismissableLayer` callbacks (`onEscapeKeyDown`) over custom listeners.
- **Comments & disables:** Leave one consolidated comment for inline comments with undefined terms, unclear pronouns, or contradictions, and for `oxlint-disable`/`stylelint-disable` explaining _what_ instead of _why_.
