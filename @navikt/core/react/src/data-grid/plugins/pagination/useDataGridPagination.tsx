import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { useAnnounce } from "../../../form/combo-box/list/useAnnounce";
import { useEventCallback } from "../../../utils/hooks";
import { useI18n } from "../../../utils/i18n/i18n.hooks";
import { useDataGridContext } from "../../root/DataGridRoot.context";
import type { DataGridPlugin } from "../dataGridPlugins";
import { DataGridPaginationContextProvider } from "./DataGridPagination.context";
import type { UseDataGridPaginationConfig } from "./DataGridPagination.types";
import { DEFAULT_PAGE_SIZE, sanitizePageSize } from "./helpers/paginate-data";
import { getPaginationRange } from "./helpers/pagination-range";
import { getPaginationSummary } from "./helpers/pagination-summary";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

interface DataGridPaginationProviderInternalProps {
  page: number;
  pageSize: number;
  pageSizeOptions: number[];
  totalRows: number | undefined;
  hasNextPage: boolean | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: ((pageSize: number) => void) | undefined;
  children: React.ReactNode;
}

/**
 * Resolves pagination state for `DataGrid.Pagination`.
 * Announces page changes here (not in the bar) so they are read once per grid,
 * even when `DataGrid.Pagination` is rendered more than once.
 * Nothing is announced while no bar is mounted, since there are no visible controls to describe.
 */
function DataGridPaginationProviderInternal({
  page,
  pageSize,
  pageSizeOptions,
  totalRows,
  hasNextPage,
  onPageChange,
  onPageSizeChange,
  children,
}: DataGridPaginationProviderInternalProps) {
  const grid = useDataGridContext();
  const { isLoading = false, data } = grid;
  const translate = useI18n("DataGrid");

  const range = getPaginationRange({
    page,
    pageSize,
    pageRowCount: data.length,
    totalRows,
    hasNextPage,
  });

  const summaryText = getPaginationSummary(translate, {
    from: range.from,
    to: range.to,
    totalRows,
  });

  const announce = useAnnounce();
  const lastAnnouncedPageRef = useRef({ page: range.page, pageSize });
  const mountedBarsRef = useRef(0);

  const registerBar = useCallback(() => {
    mountedBarsRef.current += 1;
    return () => {
      mountedBarsRef.current -= 1;
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (
      lastAnnouncedPageRef.current.page === range.page &&
      lastAnnouncedPageRef.current.pageSize === pageSize
    ) {
      return;
    }

    /* Tracked even without a bar, so mounting one later doesn't announce an old change */
    lastAnnouncedPageRef.current = { page: range.page, pageSize };
    if (mountedBarsRef.current > 0) {
      announce(summaryText);
    }
  }, [announce, isLoading, range.page, pageSize, summaryText]);

  return (
    <DataGridPaginationContextProvider
      ownerGrid={grid}
      registerBar={registerBar}
      page={range.page}
      pageCount={range.pageCount}
      canPrevious={range.canPrevious}
      canNext={range.canNext}
      isLoading={isLoading}
      pageSize={pageSize}
      pageSizeOptions={pageSizeOptions}
      summary={summaryText}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
    >
      {children}
    </DataGridPaginationContextProvider>
  );
}

/**
 * Pagination plugin hook for `DataGrid`.
 * Provides pagination state; render `<DataGrid.Pagination />` inside `DataGrid` to show the controls.
 *
 * Consumer owns all pagination state (`page` and `onPageChange`, plus `pageSize` and `onPageSizeChange` when page-size switching is enabled).
 * For client-side pagination, slice rows with `paginateData(data, page, pageSize)` before passing `data` to `DataGrid`.
 *
 * @see 🏷️ {@link UseDataGridPaginationConfig}
 *
 * @example
 * ```tsx
 * const [page, setPage] = useState(1);
 * const [pageSize, setPageSize] = useState(10);
 * const pagination = useDataGridPagination({
 *   page,
 *   onPageChange: setPage,
 *   pageSize,
 *   onPageSizeChange: (nextSize) => {
 *     setPageSize(nextSize);
 *     setPage(1);
 *   },
 *   totalRows: rows.length,
 * });
 * const pageRows = useMemo(() => paginateData(rows, page, pageSize), [rows, page, pageSize]);
 *
 * <DataGrid columns={columns} data={pageRows} plugins={{ pagination }}>
 *   <DataGrid.Table />
 *   <DataGrid.Pagination />
 * </DataGrid>
 * ```
 */
function useDataGridPagination(
  config: UseDataGridPaginationConfig,
): DataGridPlugin {
  const {
    page,
    onPageChange,
    pageSize: pageSizeProp = DEFAULT_PAGE_SIZE,
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    totalRows,
    hasNextPage,
  } = config;

  const pageSize = sanitizePageSize(pageSizeProp);

  const stableOnPageChange = useEventCallback(onPageChange);
  const stableOnPageSizeChange = useEventCallback(onPageSizeChange);
  const resolvedOnPageSizeChange = onPageSizeChange
    ? stableOnPageSizeChange
    : undefined;

  return useMemo(
    (): DataGridPlugin => ({
      transformTableContext: (children) => (
        <DataGridPaginationProviderInternal
          page={page}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          totalRows={totalRows}
          hasNextPage={hasNextPage}
          onPageChange={stableOnPageChange}
          onPageSizeChange={resolvedOnPageSizeChange}
        >
          {children}
        </DataGridPaginationProviderInternal>
      ),
    }),
    [
      page,
      pageSize,
      pageSizeOptions,
      totalRows,
      hasNextPage,
      stableOnPageChange,
      resolvedOnPageSizeChange,
    ],
  );
}

export { useDataGridPagination };
