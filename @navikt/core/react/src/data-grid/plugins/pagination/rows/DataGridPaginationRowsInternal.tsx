import React, { memo } from "react";
import { CheckmarkHeavyIcon, ChevronDownIcon } from "@navikt/aksel-icons";
import { ActionMenu } from "../../../../action-menu";
import { Button } from "../../../../button";
import { BodyShort } from "../../../../typography";
import { useI18n } from "../../../../utils/i18n/i18n.hooks";

interface DataGridPaginationRowsInternalProps {
  pageSize: number;
  pageSizeOptions: number[];
  setPageSize: ((size: number) => void) | undefined;
  summary: string;
}

/**
 * Shows which rows are displayed (e.g. "Fra 1 til 10 av 245") and lets users choose how many rows to display per page.
 * Renders plain text when `onPageSizeChange` is not provided (`setPageSize` is `undefined`).
 */
const DataGridPaginationRowsInternal = memo(
  function DataGridPaginationRowsInternal({
    pageSize,
    pageSizeOptions,
    setPageSize,
    summary,
  }: DataGridPaginationRowsInternalProps) {
    const translate = useI18n("DataGrid");

    const options = pageSizeOptions.includes(pageSize)
      ? pageSizeOptions
      : [...pageSizeOptions, pageSize];

    if (!setPageSize) {
      return (
        <BodyShort size="small" as="span">
          {summary}
        </BodyShort>
      );
    }

    return (
      <ActionMenu>
        <ActionMenu.Trigger>
          <Button
            className="aksel-data-grid__pagination-rows"
            variant="tertiary"
            data-color="neutral"
            size="small"
            icon={<ChevronDownIcon aria-hidden />}
            iconPosition="right"
            /* Starts with the visible summary (label in name) and adds what the button does */
            aria-label={translate("Pagination.pageSizeTrigger", {
              summary,
              size: pageSize,
            })}
          >
            {summary}
          </Button>
        </ActionMenu.Trigger>
        <ActionMenu.Content>
          {options.map((size) => (
            <ActionMenu.Item
              key={size}
              onSelect={() => {
                if (size !== pageSize) {
                  setPageSize(size);
                }
              }}
              role="menuitemradio"
              aria-checked={pageSize === size}
              icon={
                pageSize === size ? <CheckmarkHeavyIcon aria-hidden /> : <></>
              }
            >
              {translate("Pagination.pageSizeOption", { size })}
            </ActionMenu.Item>
          ))}
        </ActionMenu.Content>
      </ActionMenu>
    );
  },
);

export { DataGridPaginationRowsInternal };
