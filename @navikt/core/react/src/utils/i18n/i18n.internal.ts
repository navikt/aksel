/** Defaults for internal components, independent of the public locales. Cant be overridden by users. */
const internalTranslations = {
  DataGrid: {
    Pagination: {
      summary: "Fra {from} til {to} av {totalRows}",
      summaryUnknownTotal: "Fra {from}–{to}",
      summaryEmpty: "Ingen rader",
      pageSizeTrigger: "{summary}, velg antall rader per side, {size} valgt",
      pageSizeOption: "{size} per side",
      pageOfUnknownTotal: "Side {page}",
      goToPage: "Gå til side",
      ofPageCount: "av {pageCount}",
      first: "Første side",
      previous: "Forrige side",
      next: "Neste side",
      last: "Siste side",
      navLabel: "Sidenavigering",
    },
  },
  TEST_DATA: {
    label: "Internal grid",
    selected: "{count} rows selected",
  },
  Combobox2: {
    /** The "value" that is shown when multiple options are selected. */
    selectedCount: "{count} valgt",
  },
} satisfies Record<string, Record<string, string | Record<string, string>>>;

export { internalTranslations };
