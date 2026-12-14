---
"@navikt/ds-react": patch
"@navikt/ds-css": patch
---

DatePicker: Show six weeks by default to keep the calendar height stable when changing months. Dates from adjacent months are now visible and can be selected. With `onWeekNumberClick`, weeks that only contain dates from adjacent months can now also be selected.
Set `fixedWeeks={false}` to retain the previous behaviour: a variable number of weeks and hidden dates from adjacent months. `DatePicker.Standalone` keeps the previous behaviour by default; set `fixedWeeks` to opt in.
