import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { DataGrid } from "..";
import { HStack } from "../../primitives/stack";
import { paginateData } from "./pagination/helpers/paginate-data";
import { useDataGridPagination } from "./pagination/useDataGridPagination";

type InvoiceRow = {
  id: string;
  invoiceNumber: string;
  category: string;
  status: string;
  amount: string;
};

const DEMO_ROWS: InvoiceRow[] = [
  {
    id: "1",
    invoiceNumber: "INV-2026-001",
    category: "Cloud Hosting",
    status: "Paid",
    amount: "12 400 kr",
  },
  {
    id: "2",
    invoiceNumber: "INV-2026-002",
    category: "Software License",
    status: "Pending",
    amount: "4 850 kr",
  },
  {
    id: "3",
    invoiceNumber: "INV-2026-003",
    category: "Office Supplies",
    status: "Paid",
    amount: "1 290 kr",
  },
  {
    id: "4",
    invoiceNumber: "INV-2026-004",
    category: "Security Audit",
    status: "Overdue",
    amount: "28 000 kr",
  },
  {
    id: "5",
    invoiceNumber: "INV-2026-005",
    category: "Hardware",
    status: "Paid",
    amount: "19 990 kr",
  },
  {
    id: "6",
    invoiceNumber: "INV-2026-006",
    category: "Training",
    status: "Pending",
    amount: "7 500 kr",
  },
  {
    id: "7",
    invoiceNumber: "INV-2026-007",
    category: "Domain Renewal",
    status: "Paid",
    amount: "640 kr",
  },
  {
    id: "8",
    invoiceNumber: "INV-2026-008",
    category: "Monitoring",
    status: "Pending",
    amount: "3 200 kr",
  },
];

const DEMO_COLUMNS: DataGrid.Columns<InvoiceRow> = [
  {
    id: "invoiceNumber",
    header: "Invoice",
    isRowHeader: true,
    bodyCell: (row) => row.invoiceNumber,
  },
  { id: "category", header: "Category", bodyCell: (row) => row.category },
  { id: "status", header: "Status", bodyCell: (row) => row.status },
  { id: "amount", header: "Amount", bodyCell: (row) => row.amount },
];

const meta: Meta = {
  title: "ds-react/DataGrid/Plugins",
  parameters: {
    chromatic: { disable: true },
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj;

/**
 * Shows the intended consumer API for a first-party plugin hook:
 * state stays in consumer code, the hook returns a memoized `DataGridPlugin`
 * passed through `plugins={{ pagination }}`, and `DataGrid.Pagination` is placed manually.
 */
export const PaginationPlugin: Story = {
  render: function PaginationPluginDemo() {
    const [page, setPage] = useState(1);
    const pageSize = 3;

    const paginationPlugin = useDataGridPagination({
      page,
      pageSize,
      totalRows: DEMO_ROWS.length,
      onPageChange: setPage,
    });

    return (
      <DataGrid
        columns={DEMO_COLUMNS}
        data={paginateData(DEMO_ROWS, page, pageSize)}
        getRowId={(row) => row.id}
        plugins={{ pagination: paginationPlugin }}
      >
        <DataGrid.Table />
        <HStack justify="end" paddingBlock="space-16 space-0">
          <DataGrid.Pagination />
        </HStack>
      </DataGrid>
    );
  },
};
