# Aksel - Copilot Instructions

## Approach

- Narrow search space; don't replace reading code.
- Before editing: read target file + nearest related files (`index.ts`, story, test, exports).
- Prefer known paths/scripts over broad searches.
- User often edits files between turns. Before reviewing/refactoring, re-read the files (or `git diff`); never rely on earlier reads.
- Ignore release/deploy/changelog/ops scripts unless asked.

## Behavior

- Respond in the language the user prompted in, unless they request another language.
- Use concise, plain language without sacrificing technical precision or completeness.
- Lead with the outcome. Avoid filler and unnecessary apologies; summarize meaningful changes and validation when useful.
- Do not narrate routine tool use. Explain decisions, blockers, uncertainty, and tradeoffs when relevant.
- Show only what changes. Minimal diffs; don't paste whole files.
- Edit only the files the change needs (see Definition of done); no unrelated files.
- Reviews and preflight: prioritize real end-consumer impact (UX, a11y, breaking API, runtime bugs) over theoretical edge cases; don't inflate unlikely scenarios to blockers, and log unrelated issues separately instead of fixing them on the current feature branch.
- Favor perf/security; avoid re-renders, top-level side effects, unsafe HTML, env var leaks.

## Repo summary

- Nav's design system. Yarn 4 workspaces monorepo: published packages under `@navikt/`, apps (including the docs site) under `apps/`, and tooling under `tooling/`.
- Stack: TypeScript 6, React 19 (dev), Next.js 16, Storybook 11, Vitest 5, Oxlint 1 (with ESLint plugins as JS plugins), Stylelint 17, Prettier 3 (formatting). Node 24+ for local Storybook, Yarn 4.18.0.
- Published `@navikt/*` packages must stay React 17 compatible (peer `react ^17 || ^18 || ^19`).

## Start and validate

1. `corepack enable`
2. `corepack yarn install` (needs `NPM_AUTH_TOKEN` with `read:packages`). Without a token: `corepack yarn workspaces focus aksel @navikt/aksel-icons @navikt/ds-tokens @navikt/ds-css @navikt/ds-react @navikt/ds-tailwind @navikt/aksel @navikt/aksel-stylelint`
3. `corepack yarn boot` (builds all public packages; rerun after `corepack yarn clean`)

- Run agent commands through `corepack yarn`. Order: existing root/workspace script → Yarn-local binary.
- Never use `npx`, `pnpx`, `pnpm dlx`, `yarn dlx`, global binaries or curl-piped installers. Public consumer docs (`npx @navikt/aksel`) are intentional; keep them.
- If Corepack/Yarn fails because of user-level configuration, report the exact error. Never edit user-home config.
- Under the `navikt/cplt` sandbox, `Parse error when loading ~/.yarnrc.yml` means the home rc file is unreadable (EPERM), not a repo issue. Stop retrying, report it and ask the user to fix it outside the sandbox. Don't touch the repo `.yarnrc.yml`.
- Choosing checks: use the `aksel-local-validation` skill. Changed-file lint first, then the affected workspace, then root suites only when needed.

## Definition of done

- Behavior/visual change: update the implementation and closest existing story when useful. Add or update tests only for behavior that can regress or bugs that need regression coverage. Keep tests lean: put pure logic/hooks in Vitest or DOM/a11y/focus behavior in Storybook play tests. Don't duplicate coverage across both. Fold secondary invariants into existing stories instead of adding a dedicated story per edge case.
- New public export: sync component `index.ts`, `src/index.ts` (or `src/preview.ts`) and `package.json` exports, then `corepack yarn workspace aksel-playroom sync-imports` (root `lint` fails on stale playroom imports).
- User-facing change to a published package: add a changeset (`add-changeset` skill) unless told otherwise.

## Commands

- `corepack yarn oxlint --deny-warnings <files...>` / `corepack yarn stylelint <files...>`
- `corepack yarn tsc --noEmit --incremental false --project <tsconfig>` - targeted type-check
- `corepack yarn workspace <name> <script>` - e.g. `@navikt/ds-react test` (Vitest + tsc), `website test`
- `corepack yarn lint` / `corepack yarn test` / `corepack yarn boot` - root suites (slow; cross-workspace changes only)
- `corepack yarn storybook` (:6006) / `corepack yarn storybook:aksel` (website examples, :6007, no secrets) / `corepack yarn storybook:test` (play tests in Playwright Chromium, Firefox and WebKit; only Chromium when `COPILOT_CLI` is set; filter with `--browser.name=<browser>`) / `corepack yarn dev` (website, :3000, needs Sanity token)
- Targeted play tests: `corepack yarn storybook:test <path/to/X.tests.stories.tsx>` (repo root). Run after changing play tests. Under Copilot CLI this runs only Chromium (Firefox/WebKit can't launch in the cplt sandbox; CI covers them); if the browser can't launch, report tests as not run with the exact command.

## Where to edit

Path-specific rules load automatically from `.github/instructions/` (see each `applyTo`).

- `@navikt/core/react/src/<component>/` - components (`src/index.ts`, `src/preview.ts` + `package.json` exports = public API)
- `@navikt/core/css/src/` - component CSS (`index.css` imports + layers)
- `@navikt/core/tokens/src/` - design tokens · `@navikt/core/tailwind/` - Tailwind preset (generated from tokens)
- `@navikt/aksel-icons/icons/` - source SVG + YML (`src/` generated)
- `@navikt/aksel-stylelint/src/` - Stylelint rules + CSS class deprecations
- `@navikt/aksel/src/` - CLI and codemods
- `apps/website/` - Next.js docs site · `apps/sanity-studio/` - CMS schema · `apps/sanity-functions/` - Sanity Functions + Blueprint (deployed manually)
- `apps/playroom/`, `apps/mcp-server/`, `apps/figma-icon-plugin/` - apps · `tooling/` - ESLint plugin, scripts, changelog, bundle check, Sanity sync (`sanity-sync/` writes to the CMS)
- `.changeset/` - release notes · Root config: `oxlint.config.mts`, `stylelint.config.mjs`, `vitest.config.mts`, `.storybook/`

## Skills

- `aksel-local-validation` - pick and run the right lint/type/test commands
- `code-review` - review a branch, diff or PR for consumer-facing risk
- `component-contract` - define and verify component behavior, state ownership and accessibility contracts
- `add-changeset` - write `.changeset/*.md` (never run interactive `yarn changeset`)
- `ds-component-restructure` - move/rename component files to canonical layout
- `website-example` - add aksel.nav.no examples/templates

## Gotchas

- `.yarnrc.yml`: `enableScripts: false` (dependency install scripts don't run, e.g. Playwright browsers), `npmMinimalAgeGate: 7d` (new package versions under 7 days old are rejected), `defaultSemverRangePrefix: ""` (exact versions).
- Never hand-edit generated output: `esm/`, `cjs/`, `dist/`, `@navikt/aksel-icons/src/`, `@navikt/aksel/src/version.ts`, tokens `token_docs.js`, tailwind `tailwind.config.js`.
- Don't run scripts that write to Sanity/Figma/releases (`update:*`, `backup`, `fetch-new:icons`, `release`, `create-version`) unless asked.

## Coding defaults

- Small diffs. No drive-by refactors or new deps unless asked.
- Propose the simplest maintainable solution first (explicit lists, member-name checks). No TS compiler API/AST tricks in tests (slow). Ask before escalating complexity.
- Assume consumers use TypeScript: rely on strict TS types instead of runtime type/key validation, dev-only schema warnings, or defensive guards unless a real runtime boundary requires them. Prefer tightening local types/interfaces over `as` casts or premature generics. Avoid extra state/plumbing for speculative edge cases.
- Copy nearest existing pattern before writing new code.
- Stable public APIs. Prefer additive props/exports. For unpublished/WIP/preview components: put translations in `@navikt/core/react/src/utils/i18n/i18n.internal.ts` (not public `locales/{nb,nn,en}.ts`), change/remove unpublished props directly without compatibility fallbacks, and keep compound sub-components flat (`Root.Sub`, never `Root.Sub.SubSub`).
- `node:` imports for Node builtins. Never import from `esm/`/`cjs/` output.
- Preserve JSDoc on public props/components when changing public APIs. Keep inline comments short and plain-language, explaining _why_ non-obvious workarounds or invariants exist (avoid verbose or jargon-heavy prose for simple code). `oxlint-disable` and `stylelint-disable` comments must explain _why_ breaking the rule is acceptable, not what the code does. Write brief descriptions on visual Storybook stories stating what the story shows, not test instructions.
- Reuse helpers: `cl`, `composeEventHandlers`, `useId`, `omit`, `useClientLayoutEffect`, `useEventListener`.
- Skip synthetic tests when they add little or no coverage, such as documentation-only, hard-coded-value, one-to-one mapping, removed-attribute, native-behavior, and styling-only changes. Use tests or visual stories when behavior, layout, or a bug has meaningful coverage or regression value.
