---
name: implement-issue
description: "Pick up a scoped team-aksel development issue, implement it with checkpoints, and recommend its public PR description and private handoff."
argument-hint: "team-aksel issue number or URL"
disable-model-invocation: true
---

# Implement issue

Read the [shared issue workflow](../../docs/issue-workflow.md) before touching GitHub.

1. **Pick up.** Read the specified internal issue. If it lacks the `Scoped` label or the `<!-- scope:v1 -->` spec in the issue body, say so and ask whether to run `/grill-issue` then `/scope-issue` first or proceed unscoped. If proceeding, agree on the goal and acceptance criteria in the conversation before writing code. Stop for closed issues or a status inconsistent with pickup and warn about conflicting ownership. Verify any public source before deciding how the PR should link. If the source is missing or ambiguous, do not treat the mirror as internal-only; surface the problem before drafting the PR reference.
2. **Start.** Check the branch and worktree before touching GitHub. Preserve unrelated work and confirm the intended base and pickup with the developer. Assign the developer, which moves the card to `In progress 🛠`, and create a local branch with a public-safe name, such as `<feat|fix|chore>-<component>-<outcome>` (e.g. `fix-modal-escape-closes-innermost`).
3. **Build.** Confirm the acceptance criteria and any verification notes. Work in small, verifiable steps and pause for the developer at meaningful behavior or contract decisions. Use [component-contract](../component-contract/SKILL.md) when relevant, [aksel-local-validation](../aksel-local-validation/SKILL.md) for focused checks, and [add-changeset](../add-changeset/SKILL.md) for release impact. Use [code-review](../code-review/SKILL.md) for standards and consumer risk at preflight rather than repeating its checklist during implementation. When done with a step, pause for the developer to commit themselves.
4. **Write the PR description.** Follow the shared privacy and linking rules. Review the public diff, branch name, and commit messages for private material. Write the PR title and body to `.issue-drafts/<n>/pr.md`, with the reference (`Relates to #<public-n>` or `Relates to navikt/team-aksel#<n>`) on its own line. The developer pushes and opens the PR; marking it ready for review moves the card to `In review 👁`, and merging moves it to `Release prep 🪄`.
5. **Hand off.** Report the PR description path, any remaining manual steps, and any card that did not move as expected. For mirrored work, offer a public reply draft for when the issue is closed after release. Read and run the [shared retro procedure](../../docs/workflow-retro.md) with the internal issue and implementation diff; do not invoke `/workflow-retro` automatically.
