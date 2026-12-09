---
"@navikt/ds-react": major
---

Coach: Replace root-level `renderStep` with per-step `content`. Custom content replaces the full default layout, and nullish or boolean results use the default layout instead of hiding the popup. Content callbacks must not call hooks; return a component for stateful UI.
