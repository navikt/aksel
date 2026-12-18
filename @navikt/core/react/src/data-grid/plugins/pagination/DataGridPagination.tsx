import React, { forwardRef, useEffect } from "react";
import { cl } from "../../../utils/helpers";
import { useDataGridPaginationContext } from "./DataGridPagination.context";
import { DataGridPaginationPagesInternal } from "./pages/DataGridPaginationPagesInternal";
import { DataGridPaginationRowsInternal } from "./rows/DataGridPaginationRowsInternal";

interface DataGridPaginationProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: never;
  /**
   * Accessible name for the page navigation landmark.
   * Give each instance a unique name when rendering more than one.
   * @default "Sidenavigering"
   */
  "aria-label"?: string;
}

/**
 * Pagination controls for `DataGrid`. Requires the pagination plugin (`useDataGridPagination`).
 * Can be placed anywhere inside `DataGrid`, and rendered more than once.
 *
 * **WARNING: This component is in active development and may receive breaking changes outside major releases!**
 *
 * @see 🏷️ {@link DataGridPaginationProps}
 *
 * @example
 * ```jsx
 * <DataGrid columns={columns} data={pageRows} plugins={{ pagination }}>
 *   <DataGrid.Table />
 *   <DataGrid.Pagination />
 * </DataGrid>
 * ```
 */
const DataGridPagination = forwardRef<HTMLDivElement, DataGridPaginationProps>(
  ({ className, "aria-label": ariaLabel, ...rest }, forwardedRef) => {
    const {
      page,
      pageCount,
      canPrevious,
      canNext,
      isLoading,
      pageSize,
      pageSizeOptions,
      summary,
      onPageChange,
      onPageSizeChange,
      registerBar,
    } = useDataGridPaginationContext();

    useEffect(() => registerBar(), [registerBar]);

    return (
      <div
        {...rest}
        ref={forwardedRef}
        className={cl("aksel-data-grid__pagination", className)}
      >
        <DataGridPaginationRowsInternal
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          setPageSize={onPageSizeChange}
          summary={summary}
        />
        <DataGridPaginationPagesInternal
          page={page}
          pageCount={pageCount}
          canPrevious={canPrevious}
          canNext={canNext}
          isLoading={isLoading}
          setPage={onPageChange}
          navLabel={ariaLabel}
        />
      </div>
    );
  },
);

// oxlint-disable-next-line typescript/no-namespace
export namespace DataGridPagination {
  export type Props = DataGridPaginationProps;
}

export { DataGridPagination };
export type { DataGridPaginationProps };
