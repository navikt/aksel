---
name: grill-issue
description: "Interview the developer about a team-aksel issue, or new work without an issue, and settle Aksel-specific design decisions before scoping."
argument-hint: "team-aksel issue number or URL, or a description of new work"
disable-model-invocation: true
---

# Grill issue

Read the [shared issue workflow](../../docs/issue-workflow.md). This skill is for decisions, not writing specs or changing GitHub.

1. If no issue is referenced, say that no internal issue exists yet. Search `navikt/team-aksel` for likely duplicates and ask whether to continue one of them. Otherwise, grill from the developer's description; `/scope-issue` proposes creating the issue afterwards. Use a short slug as the draft key.
2. Read the internal issue, if any, and relevant comments. If mirrored, read the verified public source. If the source was deleted or is unavailable, state that limitation and use the preserved snapshot without assuming it is current. Inspect the affected packages, their patterns, and existing tests or stories. Use [component-contract](../component-contract/SKILL.md) when public component behavior is affected.
3. Map the open decisions and their dependencies. In each round, ask only questions whose prerequisites are settled. State your recommendation and tradeoff for each; wait for answers before asking dependent questions. Look up facts yourself instead of asking the developer for them. If a decision must wait on someone else, record the blocker and who can resolve it.
4. Before closing, explicitly settle or record **no impact** or an **open question** for each Aksel checkpoint:
   - Accessibility / WCAG: keyboard, focus, semantics and ARIA, screen readers.
   - React 17 and SSR compatibility.
   - Tokens and Figma parity.
   - i18n: `nb`, `nn`, and `en`.
   - Docs and `aksel.nav.no` examples.
   - Semver, breaking changes, and changesets.
5. Once no actionable decisions remain, write the agreed outcome, decisions, observable acceptance criteria, any verification notes, checkpoint results, and remaining blockers to `.issue-drafts/<key>/grill.md` (see [local drafts](../../docs/issue-workflow.md#local-drafts)).
6. Get a second opinion. Start a read-only sub-agent on a model from a different provider than the current session (e.g. a GPT model if you are Claude, and vice versa) with high reasoning effort. If none is available, use the strongest other model and say so. Give it the draft path and the issue reference, not this conversation. Ask it to report only missing decisions, contradictions, untestable criteria, wrong assumptions about the code, and unhandled checkpoints. Verify each finding yourself, then raise the valid ones with the developer and update the draft.
7. Show a short summary and the draft path, and ask the developer to confirm it reflects the discussion. Tell them to invoke `/scope-issue` next in the same session.

Do not mutate issues during the interview. If the developer wants to pause, save the current state to the draft and offer a brief handoff comment on the internal issue, if one exists. Show the exact text and post it only with explicit approval. Never post it on the public issue.
