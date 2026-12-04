---
"@navikt/ds-react": patch
---

MonthPicker: Fixed inverted `isInvalid` flag and mid-month `fromDate`/`toDate` handling in `useMonthpicker`, and `disabled` matchers with both `after` and `before` now match only the interval instead of everything after `after`.
