import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DataGrid } from "../..";
import { paginateData } from "./helpers/paginate-data";
import { useDataGridPagination } from "./useDataGridPagination";

type Row = { id: string; name: string };

const ROWS: Row[] = Array.from({ length: 25 }, (_, index) => ({
  id: String(index + 1),
  name: `Rad ${index + 1}`,
}));

const COLUMNS: DataGrid.Columns<Row> = [
  {
    id: "name",
    header: "Navn",
    isRowHeader: true,
    bodyCell: (row) => row.name,
  },
];

const meta: Meta = {
  title: "ds-react/DataGrid/Pagination/tests",
  parameters: {
    layout: "padded",
    chromatic: { disable: true },
  },
};

export default meta;

type Story = StoryObj;

function TwoBarsDemo() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const pagination = useDataGridPagination({
    page,
    onPageChange: setPage,
    pageSize,
    onPageSizeChange: (nextSize) => {
      setPageSize(nextSize);
      setPage(1);
    },
    totalRows: ROWS.length,
  });

  return (
    <DataGrid
      columns={COLUMNS}
      data={paginateData(ROWS, page, pageSize)}
      getRowId={(row) => row.id}
      plugins={{ pagination }}
    >
      <DataGrid.Pagination aria-label="Sidenavigering øverst" />
      <DataGrid.Table />
      <DataGrid.Pagination aria-label="Sidenavigering nederst" />
    </DataGrid>
  );
}

/**
 * Two manually placed bars share state from the plugin and expose uniquely named
 * navigation landmarks. Page and page-size changes from either bar update both.
 */
export const TestManualPlacementSharedState: Story = {
  render: () => <TwoBarsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const topNav = within(
      canvas.getByRole("navigation", { name: "Sidenavigering øverst" }),
    );
    const bottomNav = within(
      canvas.getByRole("navigation", { name: "Sidenavigering nederst" }),
    );

    expect(topNav.getByRole("textbox", { name: "Gå til side" })).toHaveValue(
      "1",
    );
    expect(canvas.getByText("Rad 1")).toBeInTheDocument();
    expect(canvas.queryByText("Rad 11")).not.toBeInTheDocument();

    await userEvent.click(
      bottomNav.getByRole("button", { name: "Neste side" }),
    );

    expect(topNav.getByRole("textbox", { name: "Gå til side" })).toHaveValue(
      "2",
    );
    expect(bottomNav.getByRole("textbox", { name: "Gå til side" })).toHaveValue(
      "2",
    );
    expect(canvas.getByText("Rad 11")).toBeInTheDocument();
    expect(canvas.queryByText("Rad 1")).not.toBeInTheDocument();
    expect(canvas.getAllByText("Fra 11 til 20 av 25")).toHaveLength(2);

    const [topPageSizeTrigger] = canvas.getAllByRole("button", {
      name: /velg antall rader per side, 10 valgt/,
    });
    await userEvent.click(topPageSizeTrigger);
    /* Menu content is portaled outside the canvas */
    await userEvent.click(
      await within(document.body).findByRole("menuitemradio", {
        name: "25 per side",
      }),
    );

    expect(canvas.getAllByText("Fra 1 til 25 av 25")).toHaveLength(2);
    expect(canvas.getByText("Rad 25")).toBeInTheDocument();
    expect(
      bottomNav.getByRole("button", { name: "Neste side" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};
