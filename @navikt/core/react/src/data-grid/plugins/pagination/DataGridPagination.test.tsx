import { render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DataGrid } from "../..";
import { paginateData } from "./helpers/paginate-data";
import { useDataGridPagination } from "./useDataGridPagination";

const rows = Array.from({ length: 25 }, (_, i) => ({ id: i }));

function PaginatedGrid({
  page,
  children,
}: {
  page: number;
  children?: React.ReactNode;
}) {
  const pagination = useDataGridPagination({
    page,
    onPageChange: () => {},
    totalRows: rows.length,
  });

  return (
    <DataGrid
      columns={[]}
      data={paginateData(rows, page, 10)}
      plugins={{ pagination }}
    >
      {children}
    </DataGrid>
  );
}

describe("DataGrid.Pagination", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("throws a descriptive error when the pagination plugin is missing", () => {
    /* React logs caught render errors */
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
      render(
        <DataGrid columns={[]} data={[]}>
          <DataGrid.Pagination />
        </DataGrid>,
      ),
    ).toThrow(
      /DataGrid.Pagination must be used within a DataGrid with the pagination plugin/,
    );
  });

  test("throws inside a nested grid without the plugin", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
      render(
        <PaginatedGrid page={1}>
          <DataGrid columns={[]} data={[]}>
            <DataGrid.Pagination />
          </DataGrid>
        </PaginatedGrid>,
      ),
    ).toThrow(
      /DataGrid.Pagination must be used within a DataGrid with the pagination plugin/,
    );
  });

  test("announces page changes only while a pagination bar is mounted", () => {
    const { rerender } = render(<PaginatedGrid page={1} />);
    const status = screen.getByRole("status");
    /* The live region is shared, so clear text left by earlier tests */
    status.textContent = "";

    rerender(<PaginatedGrid page={2} />);
    expect(status).toBeEmptyDOMElement();

    rerender(
      <PaginatedGrid page={2}>
        <DataGrid.Pagination />
      </PaginatedGrid>,
    );
    expect(status).toBeEmptyDOMElement();

    rerender(
      <PaginatedGrid page={3}>
        <DataGrid.Pagination />
      </PaginatedGrid>,
    );
    expect(status).toHaveTextContent("Fra 21 til 25 av 25");
  });
});
