---
description: "Writing changeset files for versioning public @navikt packages."
applyTo: ".changeset/**"
---

# Changesets

`yarn changeset` is interactive. Agents write `.changeset/<kebab-slug>.md` directly (see the `add-changeset` skill):

```md
---
"@navikt/ds-react": patch
---

Component: Short, user-facing description of the change
```

- Publishable packages (versioned together via `fixed` in `config.json`): `@navikt/ds-react`, `@navikt/ds-css`, `@navikt/ds-tokens`, `@navikt/ds-tailwind`, `@navikt/aksel-icons`, `@navikt/aksel`, `@navikt/aksel-stylelint`. List only the packages actually changed.
- Everything in `config.json` `ignore` (website, playroom, mcp, tooling, sanity) never gets a changeset.
- Internal utilities under `utils/components/*` (e.g. `Listbox`, `DismissableLayer`) only need a changeset if a published component's consumer behavior changes, and the summary must name the published component rather than the internal utility.
- Write summaries in **English** using `<Component>: <what changed for consumers>`. Omit redundant package prefixes (e.g. avoid `Tailwind:` under `@navikt/ds-tailwind`). Entries go into the public changelog, so write for consumers, not reviewers.
- Keep entries short, ideally one sentence. The whole entry is shown on aksel.nav.no, so leave implementation details and edge cases to docs and the PR.
- Don't edit `config.json`, `CHANGELOG.md` files or package versions. The release workflow does that.
