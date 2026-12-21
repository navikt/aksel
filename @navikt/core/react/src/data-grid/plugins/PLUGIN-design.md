## Nå

```tsx
const pageSize = 10;

function Demo() {
    const [page, setPage] = useState(1);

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
      </DataGrid>
    );
},
```

## Alt 1: Context (krever `<DataGrid />` wrapper)

```tsx
const pageSize = 10;

function Demo() {
    const [page, setPage] = useState(1);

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
        <DataGrid.Pagination />
      </DataGrid>
    );
},
```

## Alt 2: Bygd inn i plugin-hook (bruk hvor som helst)

```tsx
const pageSize = 10;

function Demo() {
    const [page, setPage] = useState(1);

    const {plugin, dataGridPagination} = useDataGridPagination({
        page,
        pageSize,
        totalRows: DEMO_ROWS.length,
        onPageChange: setPage,
        isLoading: // state må inn her
    });

    return (
      <VStack>
          {dataGridPagination}
          <DataGrid
            columns={DEMO_COLUMNS}
            data={paginateData(DEMO_ROWS, page, pageSize)}
            getRowId={(row) => row.id}
            plugins={{ pagination: plugin }}
          >
            <DataGrid.Table />
          </DataGrid>
      <VStack>
    );
},
```

## Alt 2B: Bygd inn i plugin-hook (bruk hvor som helst)

```tsx
const pageSize = 10;

function Demo() {
    // const [page, setPage] = useState(1);

    const {plugin, DataGridPagination} = useDataGridPagination({
        page,
        pageSize,
        totalRows: DEMO_ROWS.length,
        onPageChange: setPage,
        isLoading: // state må inn her
    });

    const {plugin, DataGridSettings} = useDataGridSettings({
        ...
    });

    return (
      <VStack>
          <Toolbar>

          <DataGridPagination className=""/>
          <DataGridSettings className=""/>
        </Toolbar>
          <DataGrid
            columns={DEMO_COLUMNS}
            data={paginateData(DEMO_ROWS, page, pageSize)}
            getRowId={(row) => row.id}
            plugins={{ pagination: plugin }}
          >
            <DataGrid.Table />
          </DataGrid>
      <VStack>
    );
},
```

## Alt 3: Callback

```tsx
const pageSize = 10;

function Demo() {
    const [page, setPage] = useState(1);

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
        {({slots}) => {
          return (
            <VStack>
              <div>
                {slots.table}
              </div>
              <div>
                {slots.pagination}
              </div>
            </VStack>
           );
        }}
      </DataGrid>
    );
},
```

## Alt 4: Plugin-prop

```tsx
const pageSize = 10;

function Demo() {
    const [page, setPage] = useState(1);

    const paginationPlugin = useDataGridPagination({
        page,
        pageSize,
        totalRows: DEMO_ROWS.length,
        onPageChange: setPage,
    });

    return (
      <VStack>
          <DataGrid.Pagination plugin={paginationPlugin} />
          <DataGrid
            columns={DEMO_COLUMNS}
            data={paginateData(DEMO_ROWS, page, pageSize)}
            getRowId={(row) => row.id}
            plugins={{ pagination: paginationPlugin }}
          >
            <DataGrid.Table />
          </DataGrid>
      <VStack>
    );
},
```

### Alt 5: Datagrid hook

```tsx
const pageSize = 10;

function Demo() {
  const [page, setPage] = useState(1);

  const paginationPlugin = useDataGridPagination({
    page,
    pageSize,
    totalRows: DEMO_ROWS.length,
    onPageChange: setPage,
  });

  const grid = useDataGrid({
    columns: DEMO_COLUMNS,
    data: paginateData(DEMO_ROWS, page, pageSize),
    getRowId: (row) => row.id,
    plugins: { pagination: paginationPlugin },
  });

  return (
    <VStack>
      <DataGrid.Pagination grid={grid} />
      <DataGrid.Table grid={grid} />
    </VStack>
  );
}
```
