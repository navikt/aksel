import React, { useMemo, useState } from "react";
import { consoleWarning } from "../../../utils/helpers/consoleWarning";
import { useEventCallback } from "../../../utils/hooks";
import { useI18n } from "../../../utils/i18n/i18n.hooks";
import { useDataGridContext } from "../../root/DataGridRoot.context";
import type { DataGridPlugin } from "../dataGridPlugins";
import type {
  DataGridPaginationAlign,
  DataGridPaginationPosition,
  UseDataGridPaginationConfig,
} from "./DataGridPagination.types";
import {
  DataGridPaginationContextProvider,
  type DataGridPaginationContextValue,
} from "./context/DataGridPagination.context";
import { DEFAULT_PAGE_SIZE, sanitizePageSize } from "./helpers/paginate-data";
import {
  type PaginationRange,
  getPaginationRange,
} from "./helpers/pagination-range";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Keeps the last settled value so UI state (summary, auto-hide) does not flicker while loading.
 * Pass a stable or memoized `value` when `T` is an object so `Object.is` avoids redundant state updates.
 */
function useSettledValue<T>(value: T, isLoading: boolean): T {
  const [settled, setSettled] = useState(value);

  if (!isLoading && !Object.is(settled, value)) {
    setSettled(value);
  }

  return isLoading ? settled : value;
}

function shouldAutoHidePagination({
  range,
  pageSize,
  pageSizeOptions,
  allowPageSizeChange,
  totalRows,
  hasNextPage,
}: {
  range: PaginationRange;
  pageSize: number;
  pageSizeOptions: number[];
  allowPageSizeChange: boolean;
  totalRows: number | undefined;
  hasNextPage: boolean | undefined;
}): boolean {
  const validPageSizeOptions = pageSizeOptions.filter(
    (size) => Number.isFinite(size) && size >= 1,
  );
  const minPageSizeOption =
    validPageSizeOptions.length > 0
      ? Math.min(...validPageSizeOptions)
      : pageSize;

  /*
   * Only auto-hide when a single page cannot become multi-page via the page-size menu,
   * preventing page-size lock-out and focus loss when switching to a larger page size.
   */
  const cannotExpandToMultiplePages =
    !allowPageSizeChange ||
    (totalRows !== undefined && totalRows <= minPageSizeOption);

  return (
    range.pageCount !== undefined &&
    range.pageCount <= 1 &&
    hasNextPage !== true &&
    range.page === 1 &&
    cannotExpandToMultiplePages
  );
}

function warnInvalidPaginationConfig({
  canChangePageSize,
  pageSize,
  pageSizeOptions,
  totalRows,
}: {
  canChangePageSize: boolean;
  pageSize: number;
  pageSizeOptions: number[];
  totalRows: number | undefined;
}) {
  if (canChangePageSize) {
    if (pageSizeOptions.length === 0) {
      consoleWarning(
        "DataGrid pagination: `pageSizeOptions` must not be empty.",
      );
    }
    if (new Set(pageSizeOptions).size !== pageSizeOptions.length) {
      consoleWarning(
        "DataGrid pagination: `pageSizeOptions` must contain unique values.",
      );
    }
    if (pageSizeOptions.some((size) => !Number.isInteger(size) || size <= 0)) {
      consoleWarning(
        "DataGrid pagination: `pageSizeOptions` must contain positive integers.",
      );
    }
    if (!pageSizeOptions.includes(pageSize)) {
      consoleWarning(
        "DataGrid pagination: the effective `pageSize` is missing from `pageSizeOptions`.",
      );
    }
  }
  if (totalRows !== undefined && totalRows < 0) {
    consoleWarning("DataGrid pagination: `totalRows` must not be negative.");
  }
}

interface DataGridPaginationWrapperInternalProps {
  page: number;
  pageSize: number;
  pageSizeOptions: number[];
  allowPageSizeChange: boolean;
  totalRows: number | undefined;
  hasNextPage: boolean | undefined;
  position: DataGridPaginationPosition;
  align: DataGridPaginationAlign;
  navLabel: string | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  children: React.ReactNode;
}

function DataGridPaginationWrapperInternal({
  page,
  pageSize,
  pageSizeOptions,
  allowPageSizeChange,
  totalRows,
  hasNextPage,
  position,
  align,
  navLabel,
  onPageChange,
  onPageSizeChange,
  children,
}: DataGridPaginationWrapperInternalProps) {
  const { isLoading = false, data, gridId } = useDataGridContext();
  const translate = useI18n("DataGrid");
  const pageRowCount = data.length;

  const resolveRange = (targetPage: number) =>
    getPaginationRange(
      totalRows !== undefined
        ? { page: targetPage, pageSize, pageRowCount, totalRows }
        : {
            page: targetPage,
            pageSize,
            pageRowCount,
            hasNextPage: Boolean(hasNextPage),
          },
    );

  const range = resolveRange(page);

  const setPage = useEventCallback((requestedPage: number) => {
    const nextRange = resolveRange(requestedPage);
    if (nextRange.page !== page) {
      onPageChange(nextRange.page);
    }
  });

  const setPageSize = useEventCallback((nextSize: number) => {
    if (nextSize === pageSize) {
      return;
    }
    onPageSizeChange(nextSize);
  });

  const currentSummary = useMemo(
    () => ({ from: range.from, to: range.to, totalRows }),
    [range.from, range.to, totalRows],
  );
  const summary = useSettledValue(currentSummary, isLoading);

  const currentShouldHide = shouldAutoHidePagination({
    range,
    pageSize,
    pageSizeOptions,
    allowPageSizeChange,
    totalRows,
    hasNextPage,
  });
  const shouldHide = useSettledValue(currentShouldHide, isLoading);
  const hideBars = position === "none" || shouldHide;

  const baseNavLabel = navLabel ?? translate("Pagination.navLabel");
  const aboveNavLabel =
    position === "both"
      ? translate("Pagination.navLabelAbove", { label: baseNavLabel })
      : baseNavLabel;
  const belowNavLabel =
    position === "both"
      ? translate("Pagination.navLabelBelow", { label: baseNavLabel })
      : baseNavLabel;

  const showAbove = !hideBars && (position === "above" || position === "both");
  const showBelow = !hideBars && (position === "below" || position === "both");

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
      allowPageSizeChange,
      isLoading,
      align,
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
      allowPageSizeChange,
      isLoading,
      align,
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
    allowPageSizeChange = true,
    totalRows,
    hasNextPage,
    position = "below",
    align = "end",
    navLabel,
  } = config;

  const pageSize = sanitizePageSize(pageSizeProp);
  const canChangePageSize =
    allowPageSizeChange && onPageSizeChange !== undefined;

  /* Keeps the reference stable when consumers pass a new array literal with identical values */
  const pageSizeOptionsKey = pageSizeOptionsProp.join(",");
  const pageSizeOptions = useMemo(
    () => pageSizeOptionsProp,
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [pageSizeOptionsKey],
  );

  const stableOnPageChange = useEventCallback(onPageChange);
  const stableOnPageSizeChange = useEventCallback((size: number) => {
    onPageSizeChange?.(size);
  });

  if (process.env.NODE_ENV !== "production") {
    warnInvalidPaginationConfig({
      canChangePageSize,
      pageSize,
      pageSizeOptions,
      totalRows,
    });
  }

  return useMemo(
    (): DataGridPlugin => ({
      transformTableContext: (children) => (
        <DataGridPaginationWrapperInternal
          page={page}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          allowPageSizeChange={canChangePageSize}
          totalRows={totalRows}
          hasNextPage={hasNextPage}
          position={position}
          align={align}
          navLabel={navLabel}
          onPageChange={stableOnPageChange}
          onPageSizeChange={stableOnPageSizeChange}
        >
          {children}
        </DataGridPaginationWrapperInternal>
      ),
    }),
    [
      page,
      pageSize,
      pageSizeOptions,
      canChangePageSize,
      totalRows,
      hasNextPage,
      position,
      align,
      navLabel,
      stableOnPageChange,
      stableOnPageSizeChange,
    ],
  );
}

export { useDataGridPagination };
