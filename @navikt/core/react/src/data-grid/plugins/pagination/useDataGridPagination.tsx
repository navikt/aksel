import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAnnounce } from "../../../form/combo-box/list/useAnnounce";
import { useEventCallback } from "../../../utils/hooks";
import { useI18n } from "../../../utils/i18n/i18n.hooks";
import { useDataGridContext } from "../../root/DataGridRoot.context";
import type { DataGridPlugin } from "../dataGridPlugins";
import type {
  DataGridPaginationPosition,
  UseDataGridPaginationConfig,
} from "./DataGridPagination.types";
import { DEFAULT_PAGE_SIZE, sanitizePageSize } from "./helpers/paginate-data";
import { getPaginationRange } from "./helpers/pagination-range";
import { getPaginationSummary } from "./helpers/pagination-summary";
import { DataGridPaginationPagesInternal } from "./pages/DataGridPaginationPagesInternal";
import { DataGridPaginationRowsInternal } from "./rows/DataGridPaginationRowsInternal";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Holds the previous non-loading value (or initial value on first load) so summary text does not flicker while loading.
 */
function useSettledValue<T>(value: T, isLoading: boolean): T {
  const [settled, setSettled] = useState(value);

  if (!isLoading && !Object.is(settled, value)) {
    setSettled(value);
  }

  return isLoading ? settled : value;
}

interface DataGridPaginationWrapperInternalProps {
  page: number;
  pageSize: number;
  pageSizeOptions: number[];
  totalRows: number | undefined;
  hasNextPage: boolean | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: ((pageSize: number) => void) | undefined;
  children: React.ReactNode;
  position: DataGridPaginationPosition;
}

function DataGridPaginationWrapperInternal({
  page,
  pageSize,
  pageSizeOptions,
  totalRows,
  hasNextPage,
  onPageChange,
  onPageSizeChange,
  position,
  children,
}: DataGridPaginationWrapperInternalProps) {
  const { isLoading = false, data } = useDataGridContext();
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

    lastAnnouncedPageRef.current = { page: range.page, pageSize };
    announce(summaryText);
  }, [announce, isLoading, range.page, pageSize, summaryText]);

  const setPage = (nextPage: number) => {
    if (nextPage !== range.page) {
      onPageChange(nextPage);
    }
  };

  const setPageSize = onPageSizeChange
    ? (nextSize: number) => {
        if (nextSize !== pageSize) {
          onPageSizeChange(nextSize);
        }
      }
    : undefined;

  const settledSummary = useSettledValue(summaryText, isLoading);

  const paginationBar = (
    <div className="aksel-data-grid__pagination-wrapper">
      <div className="aksel-data-grid__pagination">
        <DataGridPaginationRowsInternal
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          setPageSize={setPageSize}
          summary={settledSummary}
        />
        <DataGridPaginationPagesInternal
          page={range.page}
          pageCount={range.pageCount}
          canPrevious={range.canPrevious}
          canNext={range.canNext}
          isLoading={isLoading}
          setPage={setPage}
        />
      </div>
    </div>
  );

  return (
    <>
      {position === "above" && paginationBar}
      {children}
      {position === "below" && paginationBar}
    </>
  );
}

/**
 * Pagination plugin hook for `DataGrid`.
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
    position = "below",
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    totalRows,
    hasNextPage,
  } = config;

  const pageSize = sanitizePageSize(pageSizeProp);

  const stableOnPageChange = useEventCallback(onPageChange);
  const stableOnPageSizeChange = useEventCallback((nextSize: number) => {
    onPageSizeChange?.(nextSize);
  });
  const resolvedOnPageSizeChange = onPageSizeChange
    ? stableOnPageSizeChange
    : undefined;

  return useMemo(
    (): DataGridPlugin => ({
      transformTableContext: (children) => {
        if (position === "none") {
          return children;
        }

        return (
          <DataGridPaginationWrapperInternal
            page={page}
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            totalRows={totalRows}
            hasNextPage={hasNextPage}
            onPageChange={stableOnPageChange}
            onPageSizeChange={resolvedOnPageSizeChange}
            position={position}
          >
            {children}
          </DataGridPaginationWrapperInternal>
        );
      },
    }),
    [
      page,
      pageSize,
      pageSizeOptions,
      totalRows,
      hasNextPage,
      stableOnPageChange,
      resolvedOnPageSizeChange,
      position,
    ],
  );
}

export { useDataGridPagination };
