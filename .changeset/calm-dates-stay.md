---
"@navikt/ds-react": patch
"@navikt/ds-css": patch
---

DatePicker: Show six weeks by default to keep the calendar height stable when changing months. Dates from adjacent months are now visible and can be selected. Set `fixedWeeks={false}` to retain the previous behaviour: a variable number of weeks and hidden dates from adjacent months.
