import { createStrictContext } from "../../../utils/helpers";
import { useDataGridContext } from "../../root/DataGridRoot.context";

type DataGridPaginationContextValue = {
  /**
   * DataGrid context value of the grid that owns this pagination.
   * Lets `DataGrid.Pagination` in a nested grid without the plugin throw instead of controlling the outer grid.
   */
  ownerGrid: unknown;
  /** Registers a mounted pagination bar. Returns an unregister function. */
  registerBar: () => () => void;
  /** 1-based page, clamped to `pageCount` when the total is known. */
  page: number;
  pageCount: number | undefined;
  canPrevious: boolean;
  canNext: boolean;
  isLoading: boolean;
  pageSize: number;
  pageSizeOptions: number[];
  /** Visible rows summary, e.g. "Fra 1 til 10 av 245". */
  summary: string;
  onPageChange: (page: number) => void;
  /** `undefined` hides the page-size menu. */
  onPageSizeChange: ((pageSize: number) => void) | undefined;
};

const PAGINATION_CONTEXT_ERROR =
  "[Aksel] DataGrid.Pagination must be used within a DataGrid with the pagination plugin (plugins={{ pagination }})";

const {
  Provider: DataGridPaginationContextProvider,
  useContext: usePaginationContext,
} = createStrictContext<DataGridPaginationContextValue>({
  name: "DataGridPaginationContext",
  errorMessage: PAGINATION_CONTEXT_ERROR,
});

/**
 * Returns pagination state for the nearest `DataGrid`.
 * Throws when that grid has no pagination plugin, including inside a nested grid.
 */
function useDataGridPaginationContext() {
  const grid = useDataGridContext(false);
  const pagination = usePaginationContext(false);

  if (!pagination || pagination.ownerGrid !== grid) {
    throw new Error(PAGINATION_CONTEXT_ERROR);
  }

  return pagination;
}

export { DataGridPaginationContextProvider, useDataGridPaginationContext };
export type { DataGridPaginationContextValue };
