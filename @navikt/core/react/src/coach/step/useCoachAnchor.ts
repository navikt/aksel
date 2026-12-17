import { useEffect, useState } from "react";
import { useClientLayoutEffect } from "../../utils-external";
import type { CoachAnchorElement, CoachStepItem } from "../Coach.types";

/**
 * Resolves the active step's anchor element, scrolls it into view, and warns if missing.
 */
function useCoachAnchor(
  step: CoachStepItem,
  stepIndex: number,
  stepId: string,
) {
  const isAnchorStep = step.type === "anchor";
  const anchorEl = isAnchorStep ? step.anchorEl : null;
  const key = isAnchorStep ? `${stepIndex}:${stepId}` : null;

  const [resolvedAnchor, setResolvedAnchor] = useState<{
    key: string;
    source: CoachAnchorElement;
    element: HTMLElement | null | undefined;
    needsRetry: boolean;
  } | null>(null);

  useClientLayoutEffect(() => {
    if (key === null) {
      setResolvedAnchor(null);
      return;
    }

    const element = typeof anchorEl === "function" ? anchorEl() : anchorEl;
    setResolvedAnchor((previous) => ({
      key,
      source: anchorEl,
      // Keep the current popup mounted while resolving a replacement for the same step.
      element:
        element ?? (previous?.key === key ? previous.element : undefined),
      needsRetry: element === null,
    }));
  }, [anchorEl, key]);

  const currentAnchor = resolvedAnchor?.key === key ? resolvedAnchor : null;
  // Retry a null result once after sibling refs have had a chance to attach.
  useEffect(() => {
    if (!currentAnchor?.needsRetry || currentAnchor.source !== anchorEl) {
      return;
    }

    const element = typeof anchorEl === "function" ? anchorEl() : anchorEl;
    // oxlint-disable-next-line react/set-state-in-effect -- Resolve a ref after sibling refs attach during the same commit.
    setResolvedAnchor((previous) =>
      previous === currentAnchor
        ? { ...currentAnchor, element, needsRetry: false }
        : previous,
    );
  }, [anchorEl, currentAnchor]);

  const isAnchorResolved = currentAnchor?.element !== undefined;
  const anchorElement = currentAnchor?.element ?? null;

  // Smooth scroll to the anchor element if it's outside the viewport.
  useEffect(() => {
    if (!anchorElement) {
      return;
    }

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    anchorElement.scrollIntoView?.({
      block: "nearest",
      inline: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [anchorElement]);

  return { anchorElement, isAnchorResolved };
}

export { useCoachAnchor };
