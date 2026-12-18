---
name: scope-issue
description: "Turn agreed decisions into a team-aksel spec, drafted as local files, and propose new issues, sub-issues and labels for approval."
argument-hint: "team-aksel issue number or URL, or the draft key of new work"
disable-model-invocation: true
---

# Scope issue

Read the [shared issue workflow](../../docs/issue-workflow.md). Synthesize; do not interview. Use `.issue-drafts/<key>/grill.md`, the current grilling conversation, an internal grilling handoff comment, or an already clear small task. Read the current issue, if any, and verify relevant package contracts. If key decisions are missing, record them as blockers and recommend `/grill-issue` instead of inventing answers.

## Draft the spec

Use these sections:

```md
<!-- scope:v1 -->

## Goal / Problem

## Acceptance criteria

## Affected packages and consumer contract

## Aksel checklist summary

## Out of scope / Open questions
```

Write observable acceptance criteria. Add a short verification note under a criterion only when the obvious test could pass while the bug remains: a shared internal changes (name the public component that should prove it), the behavior needs a real browser (native dialog, top layer, focus timing), or it spans components (nesting, portals). Use [component-contract](../component-contract/SKILL.md) where applicable. Name packages and contracts rather than brittle file paths or code snippets, except when a small prototype type or state shape records an agreed decision better than prose. Summarize all six checkpoints from [grill-issue](../grill-issue/SKILL.md), including no-impact items and blockers.

For new work, the spec becomes the body of a new issue. Keep the mirror header, marker and original snapshot intact; append the first spec after the existing body. On rescope, revise the existing marked spec instead of adding a second marker, preserving unrelated text. If its boundaries are unclear, show the full proposed replacement body before editing.

## Propose and apply

1. Write the drafts to `.issue-drafts/<key>/` (see [local drafts](../../docs/issue-workflow.md#local-drafts)): one `<issue>.md` per issue body, ready for `--body-file`, and a `plan.md` listing every change. For each issue (new or existing), `plan.md` names the title, body file, Issue Type, `Krever …` and `Område: …` labels, `Scoped` or not, and parent link. For ready work, propose `Scoped`, which moves the card to `Todo`. For work still blocked (including a needed design handoff), propose no `Scoped` label and leave it in `Backlog 🗂️`, removing a stale `Scoped` if present. Removing it does not move the card, so call out any card the developer should move back manually.
2. When needed, propose the parent and sub-issue breakdown using the shared slicing rules. Give each child its outcome, criteria, and handoffs in its own body file. Apply the readiness gate separately to every issue being marked ready; a coordination-only parent should not be offered as a coding pickup.
3. In the chat, show only a short summary: one line per issue with title, labels, and file path, plus blockers. Let the developer read and edit the files, and get explicit confirmation before any GitHub mutation.
4. Re-read the files and apply exactly what they contain. Create issues before linking them, and save the spec before adding `Scoped`. Report the resulting internal issues, or any partial failure.
