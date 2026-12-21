import React, { memo, useState } from "react";
import {
  ChevronLeftFirstIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronRightLastIcon,
} from "@navikt/aksel-icons";
import { Button } from "../../../../button";
import { TextField } from "../../../../form/textfield";
import { BodyShort } from "../../../../typography";
import { useId } from "../../../../utils-external";
import { useI18n } from "../../../../utils/i18n/i18n.hooks";
import { useShiftJumpPreview } from "./useShiftJumpPreview";

interface DataGridPaginationPagesInternalProps {
  page: number;
  pageCount: number | undefined;
  canPrevious: boolean;
  canNext: boolean;
  isLoading: boolean;
  setPage: (page: number) => void;
  /** Overrides the default `nav` landmark name. */
  navLabel: string | undefined;
}

interface DataGridPaginationPageInputProps {
  page: number;
  pageCount: number;
  isLoading: boolean;
  setPage: (page: number) => void;
}

function DataGridPaginationPageInput({
  page,
  pageCount,
  isLoading,
  setPage,
}: DataGridPaginationPageInputProps) {
  const translate = useI18n("DataGrid");
  const [pageDraft, setPageDraft] = useState<string | null>(null);
  const pageCountId = useId();

  const commitPageDraft = () => {
    if (pageDraft === null) {
      return;
    }
    const requestedPage = Number.parseInt(pageDraft, 10);
    if (!isLoading && !Number.isNaN(requestedPage)) {
      const nextPage = Math.min(Math.max(requestedPage, 1), pageCount);
      if (nextPage !== page) {
        setPage(nextPage);
      }
    }
    setPageDraft(null);
  };

  return (
    <div className="aksel-data-grid__pagination-pages-input">
      <TextField
        htmlSize={String(pageCount).length}
        label={translate("Pagination.goToPage")}
        hideLabel
        size="small"
        inputMode="numeric"
        enterKeyHint="go"
        autoComplete="off"
        aria-describedby={pageCountId}
        value={pageDraft ?? String(page)}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) =>
          setPageDraft(event.target.value.replace(/\D/g, ""))
        }
        onBlur={commitPageDraft}
        onKeyDown={(event) => {
          if (event.key === "Escape" && pageDraft !== null) {
            event.stopPropagation();
            setPageDraft(null);
            return;
          }
          if (event.key !== "Enter") {
            return;
          }
          /* Prevents submitting a surrounding form */
          event.preventDefault();
          commitPageDraft();
        }}
      />
      <BodyShort size="small" as="span" id={pageCountId}>
        {translate("Pagination.ofPageCount", { pageCount })}
      </BodyShort>
    </div>
  );
}

/**
 * Provides previous and next page controls. Hold Shift while hovering or focusing a button
 * to jump to the first page, or to the last page when the total page count is known.
 *
 * With a known total page count, a page number can be typed and submitted.
 * Out-of-range values are clamped to the first or last page.
 * Escape discards the input; Enter or blur submits.
 */
const DataGridPaginationPagesInternal = memo(
  function DataGridPaginationPagesInternal({
    page,
    pageCount,
    canPrevious,
    canNext,
    isLoading,
    setPage,
    navLabel,
  }: DataGridPaginationPagesInternalProps) {
    const translate = useI18n("DataGrid");

    const previousPreview = useShiftJumpPreview();
    const nextPreview = useShiftJumpPreview();

    const canGoLast = pageCount !== undefined;
    const showFirst = previousPreview.isShiftJump;
    const showLast = nextPreview.isShiftJump && canGoLast;

    return (
      <nav
        aria-label={navLabel ?? translate("Pagination.navLabel")}
        className="aksel-data-grid__pagination-pages"
      >
        <Button
          {...previousPreview.shiftJumpProps}
          type="button"
          className="aksel-data-grid__pagination-pages-button"
          size="small"
          variant="tertiary"
          data-color="neutral"
          icon={
            showFirst ? (
              <ChevronLeftFirstIcon aria-hidden />
            ) : (
              <ChevronLeftIcon aria-hidden />
            )
          }
          aria-label={translate(
            showFirst ? "Pagination.first" : "Pagination.previous",
          )}
          aria-disabled={isLoading || !canPrevious}
          onClick={(event) => {
            /* canPrevious (page > 1) is also the exact guard for jumping to the first page */
            if (isLoading || !canPrevious) {
              return;
            }
            setPage(event.shiftKey ? 1 : page - 1);
          }}
        />
        {pageCount === undefined ? (
          /* Without a known total, a typed page could land far past the last page */
          <BodyShort
            size="small"
            as="span"
            className="aksel-data-grid__pagination-pages-label"
            data-max-label={translate("Pagination.pageOfUnknownTotal", {
              page: "9".repeat(Math.max(3, String(page).length)),
            })}
          >
            <span>{translate("Pagination.pageOfUnknownTotal", { page })}</span>
          </BodyShort>
        ) : (
          <DataGridPaginationPageInput
            page={page}
            pageCount={pageCount}
            isLoading={isLoading}
            setPage={setPage}
          />
        )}
        <Button
          {...nextPreview.shiftJumpProps}
          type="button"
          className="aksel-data-grid__pagination-pages-button"
          size="small"
          variant="tertiary"
          data-color="neutral"
          icon={
            showLast ? (
              <ChevronRightLastIcon aria-hidden />
            ) : (
              <ChevronRightIcon aria-hidden />
            )
          }
          aria-label={translate(
            showLast ? "Pagination.last" : "Pagination.next",
          )}
          aria-disabled={isLoading || !canNext}
          onClick={(event) => {
            /* With a known pageCount, canNext (page < pageCount) is also the exact guard for jumping to the last page */
            if (isLoading || !canNext) {
              return;
            }
            setPage(event.shiftKey && canGoLast ? pageCount : page + 1);
          }}
        />
      </nav>
    );
  },
);

export { DataGridPaginationPagesInternal };
