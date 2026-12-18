import React, { forwardRef } from "react";
import { DataGridPreferences } from "../../data-grid-preferences";
import type { SelectionProps } from "../../data/table/hooks/useTableSelection";
import type { ColumnDefinitions } from "../../data/table/root/DataGridTable.types";
import { DataGridTable } from "../../data/table/root/DataGridTableRoot";
import { cl } from "../../utils/helpers";
import { useDataGridSettings } from "../hooks/useDataGridSettings";
import {
  type DataGridPlugin,
  type DataGridPlugins,
  applyTableContext,
  resolveDataGridPlugins,
} from "../plugins/dataGridPlugins";
import { DataGridPagination } from "../plugins/pagination/DataGridPagination";
import type { DataGridSettings } from "./DataGrid.types";
import { DataGridContextProvider } from "./DataGridRoot.context";

interface DataGridProps<RowT> {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Definitions of the columns to display.
   */
  columns: ColumnDefinitions<RowT>;
  /**
   * The data to display.
   *
   * Each object in the array represents a row, and the properties of the
   * object are used to render the cells based on `columnDefinitions`.
   */
  data: RowT[];
  /**
   * Function to get unique row ID from row data.
   *
   * If not provided, the row index will be used as ID.
   * This can cause issues if your data changes dynamically,
   * so it's recommended to provide a stable ID if possible.
   */
  getRowId?: (rowData: RowT) => string;
  /**
   * Object with props related to row selection.
   */
  selection?: SelectionProps<RowT>;
  /**
   * Determines if the data grid is in a loading state.
   * See `loadingContent` prop on the `DataGrid.Table` component for display settings.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Settings for the data grid.
   */
  settings?: DataGridSettings;
  /**
   * Default settings for the data grid. These will be used if `settings` prop is not provided.
   */
  defaultSettings?: DataGridSettings;
  /**
   * Callback fired when settings are changed. The new settings will be passed as an argument.
   */
  onSettingsChange?: (newSettings: DataGridSettings) => void;
  /**
   * Plugins that extend DataGrid rendering (e.g. pagination).
   */
  plugins?: DataGridPlugins;
}

interface DataGridComponent {
  <RowT>(
    props: DataGridProps<RowT> & React.RefAttributes<HTMLDivElement>,
  ): React.ReactElement | null;
  /**
   * @see 🏷️ {@link DataGridTable.Props}
   *
   * @example
   * <DataGrid columns={columnDefs} data={rowData} getRowId={(row) => row.id}>
   *   <DataGrid.Table />
   * </DataGrid>
   */
  Table: typeof DataGridTable;
  /**
   * @see 🏷️ {@link DataGridPreferences.Props}
   *
   * @example
   * <DataGrid columns={columns} data={data} onSettingsChange={handleSettingsChange}>
   *   <DataGrid.Preferences />
   * </DataGrid>
   */
  Preferences: typeof DataGridPreferences;
  /**
   * Requires the pagination plugin (`useDataGridPagination`).
   * @see 🏷️ {@link DataGridPagination.Props}
   *
   * @example
   * <DataGrid columns={columns} data={pageRows} plugins={{ pagination }}>
   *   <DataGrid.Table />
   *   <DataGrid.Pagination />
   * </DataGrid>
   */
  Pagination: typeof DataGridPagination;
}

/**
 * Component for displaying tabular data.
 *
 * @see [📝 Documentation](https://aksel.nav.no/komponenter/core/datagrid)
 * @see 🏷️ {@link DataGridProps}
 *
 * @example
 * ```jsx
 * <DataGrid columns={columnDefs} data={rowData} getRowId={(row) => row.id}>
 *   <DataGrid.Preferences />
 *   <DataGrid.Table />
 * </DataGrid>
 * ```
 */
const DataGridInternal = forwardRef<HTMLDivElement, DataGridProps<any>>(
  (
    {
      children,
      className,
      columns,
      data,
      getRowId,
      selection,
      isLoading = false,
      settings,
      defaultSettings,
      onSettingsChange,
      plugins,
      ...rest
    }: DataGridProps<unknown>,
    ref,
  ) => {
    const resolvedPlugins = resolveDataGridPlugins(plugins);
    const { settings: resolvedSettings, updateSettings } = useDataGridSettings({
      settings,
      defaultSettings,
      onSettingsChange,
    });

    return (
      <div {...rest} ref={ref} className={cl("aksel-data-grid", className)}>
        <DataGridContextProvider
          columnDefinitions={columns}
          data={data}
          getRowId={getRowId}
          selection={selection}
          isLoading={isLoading}
          tableSettings={resolvedSettings}
          updateTableSettings={updateSettings}
        >
          {applyTableContext(resolvedPlugins, children)}
        </DataGridContextProvider>
      </div>
    );
  },
);

const DataGrid = DataGridInternal as unknown as DataGridComponent;
DataGrid.Table = DataGridTable;
DataGrid.Preferences = DataGridPreferences;
DataGrid.Pagination = DataGridPagination;

// oxlint-disable-next-line typescript/no-namespace
export namespace DataGrid {
  export type Props<T = unknown> = DataGridProps<T>;
  export type Columns<T = unknown> = ColumnDefinitions<T>;
  export type Selection<T = unknown> = SelectionProps<T>;
  export type Settings = DataGridSettings;
  export type Plugin = DataGridPlugin;
  export type Plugins = DataGridPlugins;

  // oxlint-disable-next-line typescript/no-namespace
  export namespace Table {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props<T = unknown> = DataGridTable.Props<T>;
    export type Sorting = DataGridTable.Sorting;
    export type SortEntry = DataGridTable.SortEntry;
    export type SortChangeDetail = DataGridTable.SortChangeDetail;
    export type LoadingContent = DataGridTable.LoadingContent;
    export type SubRows<T = unknown> = DataGridTable.SubRows<T>;
    export type DetailsPanel<T = unknown> = DataGridTable.DetailsPanel<T>;
  }

  // oxlint-disable-next-line typescript/no-namespace
  export namespace Preferences {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = DataGridPreferences.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace
  export namespace Pagination {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = DataGridPagination.Props;
  }
}

export { DataGrid, DataGridInternal }; // DataGridRoot needs to be exported b.c. of docgen
export default DataGrid;
