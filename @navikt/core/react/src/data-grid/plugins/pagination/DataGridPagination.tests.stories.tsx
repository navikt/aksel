import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import { DataGrid, paginateData, useDataGridPagination } from "../..";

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

function RefreshWhileEditingDemo() {
  const [page, setPage] = useState(3);
  const [totalRows, setTotalRows] = useState<number | undefined>(100);
  const [isLoading, setIsLoading] = useState(false);

  const pagination = useDataGridPagination({
    page,
    onPageChange: setPage,
    pageSize: 10,
    totalRows,
  });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsLoading(true);
          setTotalRows(undefined);
        }}
      >
        Start refresh
      </button>
      <button
        type="button"
        onClick={() => {
          setPage(1);
          setTotalRows(100);
          setIsLoading(false);
        }}
        disabled={!isLoading}
      >
        Finish refresh
      </button>
      <DataGrid
        columns={COLUMNS}
        data={paginateData(ROWS, page, 10)}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        plugins={{ pagination }}
      >
        <DataGrid.Pagination aria-label="Sidenavigering" />
        <DataGrid.Table />
      </DataGrid>
    </>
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

/**
 * An in-progress page edit is discarded when refreshed data temporarily removes
 * the known page count.
 */
export const TestRefreshWhileEditing: Story = {
  render: () => <RefreshWhileEditingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pageInput = canvas.getByRole("textbox", { name: "Gå til side" });

    fireEvent.change(pageInput, { target: { value: "7" } });
    expect(pageInput).toHaveValue("7");

    await userEvent.click(
      canvas.getByRole("button", { name: "Start refresh" }),
    );
    expect(
      canvas.queryByRole("textbox", { name: "Gå til side" }),
    ).not.toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole("button", { name: "Finish refresh" }),
    );
    const refreshedPageInput = canvas.getByRole("textbox", {
      name: "Gå til side",
    });
    expect(refreshedPageInput).toHaveValue("1");

    await userEvent.click(refreshedPageInput);
    await userEvent.tab();
    expect(refreshedPageInput).toHaveValue("1");
  },
};
