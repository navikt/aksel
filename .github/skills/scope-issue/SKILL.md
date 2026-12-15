---
name: scope-issue
description: "Turn agreed decisions into a team-aksel spec and propose sub-issues and Project updates for approval."
argument-hint: "team-aksel issue number or URL"
disable-model-invocation: true
---

# Scope issue

Read the [shared issue workflow](../../docs/issue-workflow.md). Synthesize; do not interview. Use the current grilling conversation, an internal grilling handoff comment, or an already clear small task. Read the current issue and verify relevant package contracts. If key decisions are missing, record them as blockers and recommend `/grill-issue` instead of inventing answers.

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

Keep the mirror header, marker and original snapshot intact; append the first spec after the existing body. On rescope, revise the existing marked spec instead of adding a second marker, preserving unrelated text. If its boundaries are unclear, show the full proposed replacement body before editing.

## Propose and apply

1. Propose the spec, Issue Type, `Krever …` and `Område: …` labels, and Project status. For ready work, propose `Scoped` and `Prioritert backlog`. For work still blocked (including a needed design handoff), propose `Pipeline 🗂️` and no `Scoped` label, removing a stale one if present. Do not move active or completed work back to the backlog without calling out the change and getting approval.
2. When needed, propose the parent and sub-issue breakdown using the shared slicing rules. Show each child's outcome, criteria, and handoffs. Apply the readiness gate separately to every issue being marked ready; a coordination-only parent should not be offered as a coding pickup.
3. Show the proposed changes, including every issue creation, link, label, and status change. Get explicit confirmation before any GitHub mutation. Apply only the approved changes, saving the spec before marking an issue ready. Report the resulting internal issues and statuses, or any partial failure.
