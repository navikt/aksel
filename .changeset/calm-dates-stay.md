---
"@navikt/ds-react": patch
"@navikt/ds-css": patch
---

DatePicker: Show six weeks by default to keep the calendar height stable when changing months. Dates from adjacent months are now visible but disabled, and not read by screen readers. Set `fixedWeeks={false}` to retain the previous variable number of weeks.
