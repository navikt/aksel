import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  MinusIcon,
  PlusIcon,
} from "@navikt/aksel-icons";
import { DataGrid } from "../../data-grid";

type Row = {
  name: string;
  job: string;
  nestedRows?: Row[];
};

const COLUMNS: DataGrid.Columns<Row> = [
  {
    id: "name",
    header: "Name",
    bodyCell: (row) => row.name,
    isRowHeader: true,
  },
  { id: "job", header: "Job", bodyCell: (row) => row.job },
];

const DATA: Row[] = [
  {
    name: "Ada",
    job: "Dev",
    nestedRows: [{ name: "Ada Jr", job: "Intern" }],
  },
  { name: "Bo", job: "Ops" },
];

function iconPath(element: HTMLElement) {
  return element.querySelector("svg path")?.getAttribute("d") ?? "";
}

/* Full path data of a reference render of the same icon component. Both
 * sides come from the generated icon, so an SVGO update or an icon redraw
 * cannot break the assertion; only rendering the wrong icon can. The
 * generated icons carry no displayName or other stable marker, so the
 * path is the only thing that tells them apart in jsdom. */
function referenceIconPath(icon: React.ReactElement) {
  const { container } = render(icon);
  return container.querySelector("svg path")?.getAttribute("d") ?? "";
}

function renderGrid(options?: {
  selectionMode?: "none" | "single" | "multiple";
  stickyStart?: boolean;
  showExpandAll?: boolean;
  isLoading?: boolean;
}) {
  return render(
    <DataGrid
      getRowId={(row) => row.name}
      columns={COLUMNS}
      data={DATA}
      selection={{ mode: options?.selectionMode ?? "none" }}
      isLoading={options?.isLoading}
      settings={
        options?.stickyStart ? { stickyColumns: { start: 1 } } : undefined
      }
    >
      <DataGrid.Table<Row>
        detailsPanel={{
          getContent: (row) => <div>Details for {row.name}</div>,
          showExpandAll: options?.showExpandAll,
        }}
        subRows={{ getRows: (row) => row.nestedRows ?? [] }}
      />
    </DataGrid>,
  );
}

function rowElement(rowName: string) {
  const row = screen.getByText(rowName).closest("tr");
  if (!row) {
    throw new Error(`No row found for ${rowName}`);
  }
  return row;
}

function rowCells(rowName: string) {
  return Array.from(
    rowElement(rowName).querySelectorAll(":scope > td, :scope > th"),
  ) as HTMLElement[];
}

function headerCells() {
  const headerRow = document.querySelector("thead tr");
  if (!headerRow) {
    throw new Error("No header row found");
  }
  return Array.from(headerRow.querySelectorAll(":scope > th")) as HTMLElement[];
}

describe("DataGrid details and nested-row toggles (#5670)", () => {
  it("details toggle uses a chevron, like Table", () => {
    renderGrid();
    const toggle = within(rowElement("Ada")).getByRole("button", {
      name: "Vis detaljer",
    });
    expect(iconPath(toggle)).toBe(
      referenceIconPath(<ChevronDownIcon aria-hidden />),
    );
  });

  it("details toggle keeps the chevron when open", async () => {
    const user = userEvent.setup();
    renderGrid();
    const toggle = within(rowElement("Ada")).getByRole("button", {
      name: "Vis detaljer",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    const openToggle = within(rowElement("Ada")).getByRole("button", {
      name: "Skjul detaljer",
    });
    expect(openToggle).toHaveAttribute("aria-expanded", "true");
    expect(iconPath(openToggle)).toBe(
      referenceIconPath(<ChevronDownIcon aria-hidden />),
    );
  });

  it("nested-row toggle uses plus when closed and minus when open", async () => {
    const user = userEvent.setup();
    renderGrid();
    const toggle = within(rowElement("Ada")).getByRole("button", {
      name: "Vis under-rader",
    });
    expect(iconPath(toggle)).toBe(referenceIconPath(<PlusIcon aria-hidden />));
    await user.click(toggle);
    const openToggle = within(rowElement("Ada")).getByRole("button", {
      name: "Skjul under-rader",
    });
    expect(iconPath(openToggle)).toBe(
      referenceIconPath(<MinusIcon aria-hidden />),
    );
  });

  it("details toggle does not use a plus icon", () => {
    renderGrid();
    const toggle = within(rowElement("Ada")).getByRole("button", {
      name: "Vis detaljer",
    });
    expect(iconPath(toggle)).not.toBe(
      referenceIconPath(<PlusIcon aria-hidden />),
    );
  });

  it("nested-row toggle does not use a chevron", () => {
    renderGrid();
    const toggle = within(rowElement("Ada")).getByRole("button", {
      name: "Vis under-rader",
    });
    expect(iconPath(toggle)).not.toBe(
      referenceIconPath(<ChevronRightIcon aria-hidden />),
    );
  });

  it("selection cell comes before the details toggle when rows are selectable", () => {
    renderGrid({ selectionMode: "multiple" });
    const cells = rowCells("Ada");
    expect(cells[0].querySelector("input[type='checkbox']")).not.toBeNull();
    expect(
      within(cells[1]).getByRole("button", { name: "Vis detaljer" }),
    ).toBeDefined();
  });

  it("sticky offsets follow the new column order", () => {
    renderGrid({ selectionMode: "multiple", stickyStart: true });
    const cells = rowCells("Ada");
    const selectionCell = cells.find((cell) =>
      cell.querySelector("input[type='checkbox']"),
    );
    const expansionCell = cells.find(
      (cell) =>
        within(cell).queryByRole("button", { name: "Vis detaljer" }) !== null,
    );
    expect(selectionCell).toBeDefined();
    expect(expansionCell).toBeDefined();
    expect(selectionCell).toHaveStyle({ left: "0px" });
    expect(expansionCell).toHaveStyle({ left: "50px" });
  });

  it("header cells put the select-all checkbox first and the details header second", () => {
    renderGrid({ selectionMode: "multiple" });
    const cells = headerCells();
    expect(
      within(cells[0]).getByRole("checkbox", {
        name: "Velg alle synlige rader",
      }),
    ).toBeDefined();
    expect(cells[1].querySelector("button")).toBeNull();
    expect(cells[2]).toHaveTextContent("Name");
  });

  it("header expand-all button sits in the second column when enabled", () => {
    renderGrid({ selectionMode: "multiple", showExpandAll: true });
    const cells = headerCells();
    expect(
      within(cells[0]).getByRole("checkbox", {
        name: "Velg alle synlige rader",
      }),
    ).toBeDefined();
    const expandAll = within(cells[1]).getByRole("button", {
      name: "Vis alle rader",
    });
    expect(expandAll).toHaveAttribute("aria-expanded", "false");
  });

  it("single mode puts the radio first and the details toggle second", () => {
    renderGrid({ selectionMode: "single" });
    const cells = rowCells("Ada");
    expect(cells[0].querySelector("input[type='radio']")).not.toBeNull();
    expect(
      within(cells[1]).getByRole("button", { name: "Vis detaljer" }),
    ).toBeDefined();
  });

  it("single mode header cells keep the selection first", () => {
    /* showExpandAll gives the expansion header cell a button, which is
     * what tells the two empty header cells apart. Without it both are
     * empty and a position-only assertion passes on unpatched code too,
     * because the sticky offsets coincide (0px, 50px) in both orders. */
    renderGrid({
      selectionMode: "single",
      stickyStart: true,
      showExpandAll: true,
    });
    const cells = headerCells();
    expect(cells[0].querySelector("button")).toBeNull();
    expect(
      within(cells[1]).getByRole("button", { name: "Vis alle rader" }),
    ).toBeDefined();
    expect(cells[0]).toHaveStyle({ left: "0px" });
    expect(cells[1]).toHaveStyle({ left: "50px" });
  });

  it("skeleton loading renders skeleton cells in the action columns", () => {
    /* Smoke test only: the skeleton action cells are structurally
     * identical (empty header placeholders, identical Skeleton children)
     * and their sticky offsets coincide numerically between the old and
     * new column order, so no jsdom assertion can tell them apart. The
     * skeleton branches use the same offset values as the content
     * branches, which the content-identified tests above cover. */
    renderGrid({
      selectionMode: "multiple",
      stickyStart: true,
      isLoading: true,
    });
    const headCells = headerCells();
    expect(headCells).toHaveLength(4);
    expect(headCells[0]).toHaveStyle({ left: "0px" });
    expect(headCells[1]).toHaveStyle({ left: "50px" });
    const skeletonRow = document.querySelector("tbody tr[aria-hidden]");
    if (!skeletonRow) {
      throw new Error("No skeleton body row found");
    }
    const bodyCells = Array.from(
      skeletonRow.querySelectorAll(":scope > td, :scope > th"),
    ) as HTMLElement[];
    expect(bodyCells[0].querySelector(".aksel-skeleton")).not.toBeNull();
    expect(bodyCells[0]).toHaveStyle({ left: "0px" });
    expect(bodyCells[1].querySelector(".aksel-skeleton")).not.toBeNull();
    expect(bodyCells[1]).toHaveStyle({ left: "50px" });
  });
});
