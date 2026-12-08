---
"@navikt/ds-react": minor
---

CopyButton: New prop `clipboardItem` for copying rich content, for example rich text (`text/html`), images (`image/png`), or prepared content. The `ClipboardItem` is created on click, and `copyText` is copied as fallback if the browser can't write it. The copied confirmation (`activeText`/`activeIcon`) and `onActiveChange` now only trigger after copying succeeds.
