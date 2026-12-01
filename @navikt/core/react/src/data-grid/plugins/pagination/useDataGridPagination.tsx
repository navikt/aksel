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
import {
  DataGridPaginationContextProvider,
  type DataGridPaginationContextValue,
} from "./context/DataGridPagination.context";
import { DEFAULT_PAGE_SIZE, sanitizePageSize } from "./helpers/paginate-data";
import { getPaginationRange } from "./helpers/pagination-range";
import { getPaginationSummary } from "./helpers/pagination-summary";
import { DataGridPaginationPagesInternal } from "./pages/DataGridPaginationPagesInternal";
import { DataGridPaginationRowsInternal } from "./rows/DataGridPaginationRowsInternal";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Page and/or page size requested by pagination controls.
 * `page` is omitted for page-size changes so the announcement still fires whether
 * or not the consumer resets `page` to 1 inside `onPageSizeChange`.
 */
type PaginationAnnounceTarget = {
  page?: number;
  pageSize: number;
};

/**
 * Holds the previous non-loading value (or initial value on first load) so summary text does not flicker while loading.
 * Pass a stable or memoized `value` when `T` is an object so `Object.is` avoids redundant state updates.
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
  position: DataGridPaginationPosition;
  navLabel: string | undefined;
  announcePageChanges: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: ((pageSize: number) => void) | undefined;
  children: React.ReactNode;
}

function DataGridPaginationWrapperInternal({
  page,
  pageSize,
  pageSizeOptions,
  totalRows,
  hasNextPage,
  position,
  navLabel,
  announcePageChanges,
  onPageChange,
  onPageSizeChange,
  children,
}: DataGridPaginationWrapperInternalProps) {
  const { isLoading = false, data, gridId } = useDataGridContext();
  const translate = useI18n("DataGrid");
  const pageRowCount = data.length;

  const resolveRange = (targetPage: number) =>
    getPaginationRange({
      page: targetPage,
      pageSize,
      pageRowCount,
      totalRows,
      hasNextPage,
    });

  const range = resolveRange(page);

  /*
   * Tracks page/page-size requests initiated by pagination controls so only
   * user-driven transitions are announced; clamping and rejected requests stay silent.
   */
  const announce = useAnnounce();
  const announceTargetRef = useRef<PaginationAnnounceTarget | null>(null);
  const lastAnnouncedPageRef = useRef({ page: range.page, pageSize });
  const [announceRequestId, setAnnounceRequestId] = useState(0);

  useEffect(() => {
    if (!announcePageChanges) {
      announceTargetRef.current = null;
      lastAnnouncedPageRef.current = { page: range.page, pageSize };
      return;
    }

    if (isLoading) {
      return;
    }

    if (
      lastAnnouncedPageRef.current.page === range.page &&
      lastAnnouncedPageRef.current.pageSize === pageSize
    ) {
      /* Clear rejected requests so a later external change does not falsely announce. */
      announceTargetRef.current = null;
      return;
    }

    lastAnnouncedPageRef.current = { page: range.page, pageSize };
    const target = announceTargetRef.current;
    announceTargetRef.current = null;
    if (
      !target ||
      target.pageSize !== pageSize ||
      (target.page !== undefined && target.page !== range.page)
    ) {
      return;
    }

    announce(
      getPaginationSummary(translate, {
        from: range.from,
        to: range.to,
        totalRows,
      }),
    );
  }, [
    announce,
    announcePageChanges,
    isLoading,
    range.page,
    pageSize,
    range.from,
    range.to,
    totalRows,
    translate,
    announceRequestId,
  ]);

  const setPage = useEventCallback((requestedPage: number) => {
    const nextRange = resolveRange(requestedPage);
    if (nextRange.page !== page) {
      if (announcePageChanges) {
        announceTargetRef.current = { page: nextRange.page, pageSize };
        setAnnounceRequestId((id) => id + 1);
      }
      onPageChange(nextRange.page);
    }
  });

  const handlePageSizeChange = useEventCallback((nextSize: number) => {
    if (nextSize === pageSize) {
      return;
    }
    if (announcePageChanges) {
      announceTargetRef.current = { pageSize: nextSize };
      setAnnounceRequestId((id) => id + 1);
    }
    onPageSizeChange?.(nextSize);
  });
  const setPageSize = onPageSizeChange ? handlePageSizeChange : undefined;

  const currentSummary = useMemo(
    () => ({ from: range.from, to: range.to, totalRows }),
    [range.from, range.to, totalRows],
  );
  const summary = useSettledValue(currentSummary, isLoading);

  const baseNavLabel = navLabel ?? translate("Pagination.navLabel");
  const aboveNavLabel =
    position === "both"
      ? translate("Pagination.navLabelAbove", { label: baseNavLabel })
      : baseNavLabel;
  const belowNavLabel =
    position === "both"
      ? translate("Pagination.navLabelBelow", { label: baseNavLabel })
      : baseNavLabel;

  const showAbove = position === "above" || position === "both";
  const showBelow = position === "below" || position === "both";

  const contextValue: DataGridPaginationContextValue = useMemo(
    () => ({
      ownerGridId: gridId,
      page: range.page,
      pageCount: range.pageCount,
      canPrevious: range.canPrevious,
      canNext: range.canNext,
      from: summary.from,
      to: summary.to,
      totalRows: summary.totalRows,
      pageSize,
      pageSizeOptions,
      isLoading,
      showAbove,
      showBelow,
      aboveNavLabel,
      belowNavLabel,
      setPage,
      setPageSize,
    }),
    [
      gridId,
      range.page,
      range.pageCount,
      range.canPrevious,
      range.canNext,
      summary.from,
      summary.to,
      summary.totalRows,
      pageSize,
      pageSizeOptions,
      isLoading,
      showAbove,
      showBelow,
      aboveNavLabel,
      belowNavLabel,
      setPage,
      setPageSize,
    ],
  );

  return (
    <DataGridPaginationContextProvider value={contextValue}>
      {children}
    </DataGridPaginationContextProvider>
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
    onPageSizeChange,
    pageSizeOptions: pageSizeOptionsProp = DEFAULT_PAGE_SIZE_OPTIONS,
    totalRows,
    hasNextPage,
    position = "below",
    navLabel,
    announcePageChanges = true,
  } = config;

  const pageSize = sanitizePageSize(pageSizeProp);

  /* Keeps the reference stable when consumers pass a new array literal with identical values */
  const pageSizeOptionsKey = pageSizeOptionsProp.join(",");
  const pageSizeOptions = useMemo(
    () => pageSizeOptionsProp,
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [pageSizeOptionsKey],
  );

  const stableOnPageChange = useEventCallback(onPageChange);
  const stableOnPageSizeChange = useEventCallback((nextSize: number) => {
    onPageSizeChange?.(nextSize);
  });
  const resolvedOnPageSizeChange = onPageSizeChange
    ? stableOnPageSizeChange
    : undefined;

  return useMemo(
    (): DataGridPlugin => ({
      transformTableContext: (children) => (
        <DataGridPaginationWrapperInternal
          page={page}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          totalRows={totalRows}
          hasNextPage={hasNextPage}
          position={position}
          navLabel={navLabel}
          announcePageChanges={announcePageChanges}
          onPageChange={stableOnPageChange}
          onPageSizeChange={resolvedOnPageSizeChange}
        >
          {position === "above" && (
            <div className="aksel-data-grid__pagination-wrapper">
              <div className="aksel-data-grid__pagination">
                <DataGridPaginationRowsInternal />
                <DataGridPaginationPagesInternal navLabel={navLabel} />
              </div>
            </div>
          )}
          {children}
          {position === "below" && (
            <div className="aksel-data-grid__pagination-wrapper">
              <div className="aksel-data-grid__pagination">
                <DataGridPaginationRowsInternal />
                <DataGridPaginationPagesInternal navLabel={navLabel} />
              </div>
            </div>
          )}
        </DataGridPaginationWrapperInternal>
      ),
    }),
    [
      page,
      pageSize,
      pageSizeOptions,
      totalRows,
      hasNextPage,
      position,
      navLabel,
      announcePageChanges,
      stableOnPageChange,
      resolvedOnPageSizeChange,
    ],
  );
}

export { useDataGridPagination };
