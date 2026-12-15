---
name: grill-issue
description: "Interview the developer about a team-aksel issue and settle Aksel-specific design decisions before scoping."
argument-hint: "team-aksel issue number or URL"
disable-model-invocation: true
---

# Grill issue

Read the [shared issue workflow](../../docs/issue-workflow.md). This skill is for decisions, not writing specs or changing GitHub.

1. Read the internal issue and relevant comments. If mirrored, read the verified public source. If the source was deleted or is unavailable, state that limitation and use the preserved snapshot without assuming it is current. Inspect the affected packages, their patterns, and existing tests or stories. Use [component-contract](../component-contract/SKILL.md) when public component behavior is affected.
2. Map the open decisions and their dependencies. In each round, ask only questions whose prerequisites are settled. State your recommendation and tradeoff for each; wait for answers before asking dependent questions. Look up facts yourself instead of asking the developer for them. If a decision must wait on someone else, record the blocker and who can resolve it.
3. Before closing, explicitly settle or record **no impact** or an **open question** for each Aksel checkpoint:
   - Accessibility / WCAG: keyboard, focus, semantics and ARIA, screen readers.
   - React 17 and SSR compatibility.
   - Tokens and Figma parity.
   - i18n: `nb`, `nn`, and `en`.
   - Docs and `aksel.nav.no` examples.
   - Semver, breaking changes, and changesets.
4. Once no actionable decisions remain, summarize the agreed outcome, observable acceptance criteria, test seams, checkpoint results, and remaining blockers. Ask the developer to confirm this reflects the discussion. Hand off to `/scope-issue` in the same session; do not invoke it automatically. Warn the developer that they need to invoke `/scope-issue`.

Do not mutate issues during the interview. If the developer wants to pause, offer a brief handoff comment on the internal issue. Show the exact text and post it only with explicit approval. Never post it on the public issue.
