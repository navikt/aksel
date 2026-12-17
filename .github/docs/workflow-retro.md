# Workflow retro procedure

Use this procedure at `/implement-issue` handoff or when the developer runs `/workflow-retro` separately. Read the [shared issue workflow](issue-workflow.md) for access and privacy rules.

## Find concrete improvements

Read the relevant session, original scoped issue, and git or PR diff. For post-merge runs, include relevant human review feedback. Note missing evidence instead of guessing. Look for:

| Category                   | Signal                                                          |
| -------------------------- | --------------------------------------------------------------- |
| Scoping gaps               | A missing or ambiguous decision or criterion                    |
| Navigation                 | Time lost finding an entry point or tracing a hidden dependency |
| Automated checks           | A repeatable mistake an existing or new check could catch       |
| Review standards           | A judgment call that review missed or a rule that misled it     |
| Instruction bloat / no-ops | Stale or redundant instructions that did not improve the result |
| Tool economy / access      | Noisy commands, missing logs, or inaccessible context           |

Prefer deterministic checks over prose for mechanical mistakes. Inspect the relevant lint, type-check, tests, or CI wiring first: an existing check that never ran is a different finding from a missing check. Reserve review guidance for judgment calls. Prefer deleting redundant instructions or adding a short pointer over another always-loaded rule.

## Record, don't rewrite

1. Resolve the team's current rolling retro issue in `navikt/team-aksel` from an explicit reference or confirmed team guidance. Rotation by `Periode` versus month is not fixed here. If no target is confirmed, ask the developer for it; do not create or guess a destination.
2. Draft one comment with a source pointer and the high-signal findings, most consequential first. For each, include the category, concrete evidence and impact, and the smallest proposed fix or destination. Check existing comments for duplicates; add only new evidence or a materially different proposal. If there are no actionable findings, report that and skip the comment.
3. Show the draft and exact private destination, then append it with `gh issue comment <retro-n> -R navikt/team-aksel --body-file .issue-drafts/<key>/retro.md` once approved. Do not include secrets or dump session logs. If posting is blocked, follow the shared access rules and leave the draft unposted.

Never edit `.github/skills/`, instructions, or guardrails as part of the retro on a feature PR. The team reviews and applies accepted improvements separately.
