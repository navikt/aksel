type DataGridPaginationPosition = "below" | "above" | "both" | "none";

type UseDataGridPaginationConfig = {
  /** Current page number (1-based; first page is 1). */
  page: number;
  /** Called with the requested 1-based page. */
  onPageChange: (page: number) => void;
  /** Count of top-level rows across all pages. Takes precedence over `hasNextPage`. */
  totalRows?: number;
  /** Whether a page exists after the current one. Use when `totalRows` is unknown. */
  hasNextPage?: boolean;
  /**
   * Number of rows per page.
   * @default 10
   */
  pageSize?: number;
  /**
   * Called when the user selects a new page size.
   * When provided, a page-size menu is shown.
   * Does not automatically call `onPageChange`; reset `page` to `1` here if needed.
   */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * Page-size options shown in the page-size menu.
   * @default [10, 25, 50, 100]
   */
  pageSizeOptions?: number[];
  /**
   * Where to render the pagination bar relative to the table.
   * @default "below"
   */
  position?: DataGridPaginationPosition;
  /**
   * Accessible label for the pagination navigation landmark.
   * When `position` is `"both"`, each landmark is suffixed with its position so both remain distinct.
   */
  navLabel?: string;
  /**
   * Whether completed page and page-size changes are announced to screen readers.
   * When fetching asynchronously, set `isLoading` on `DataGrid` while loading so the announcement reflects the new rows.
   * @default true
   */
  announcePageChanges?: boolean;
};

export type { DataGridPaginationPosition, UseDataGridPaginationConfig };
