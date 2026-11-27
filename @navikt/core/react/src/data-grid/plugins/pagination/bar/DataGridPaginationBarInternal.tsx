import React from "react";
import { DataGridPaginationPagesInternal } from "../pages/DataGridPaginationPagesInternal";
import { DataGridPaginationRowsInternal } from "../rows/DataGridPaginationRowsInternal";

interface DataGridPaginationBarInternalProps {
  navLabel?: string;
}

function DataGridPaginationBarInternal({
  navLabel,
}: DataGridPaginationBarInternalProps) {
  return (
    <div className="aksel-data-grid__pagination-wrapper">
      <div className="aksel-data-grid__pagination">
        <DataGridPaginationRowsInternal />
        <DataGridPaginationPagesInternal navLabel={navLabel} />
      </div>
    </div>
  );
}

export { DataGridPaginationBarInternal };
