import type { ComponentMetadata } from "../utils/types/metadata";
import {
  DataGrid,
  DataGridPagination,
  DataGridPreferences,
  DataGridTable,
} from "./index";

const metadata: ComponentMetadata = {
  name: "DataGrid",
  components: {
    DataGrid,
    "DataGrid.Table": DataGridTable,
    "DataGrid.Preferences": DataGridPreferences,
    "DataGrid.Pagination": DataGridPagination,
  },
  keywords: ["data grid", "datagrid", "table", "tabell", "grid"],
  related: ["Table"],
};

export { metadata };
