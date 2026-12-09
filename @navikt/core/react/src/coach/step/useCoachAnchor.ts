import { useEffect } from "react";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { CoachStepItem } from "../Coach.types";
import { useAnchorElement } from "../anchor/useAnchorElement";

/**
 * Resolves the active step's anchor element, scrolls it into view, and warns if missing.
 */
function useCoachAnchor(step: CoachStepItem, stepIndex: number) {
  const isAnchorStep = step.type === "anchor";
  const anchorRef = isAnchorStep ? step.anchorRef : undefined;

  const { element: anchorElement, isResolved: isAnchorResolved } =
    useAnchorElement(anchorRef, {
      enabled: isAnchorStep,
      // New key forces one unresolved render per step so missing->mounted transitions don't flash a fallback dialog,
      // and two steps sharing the same anchorRef still cycle anchorElement through null to re-scroll.
      key: `${stepIndex}:${step.id}`,
    });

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
      inline: "center",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [anchorElement]);

  // Warn if the current step is an anchor type but its anchor element is not found.
  useEffect(() => {
    if (isAnchorResolved && !anchorElement) {
      consoleWarning(
        `Coach step "${step.id}" cannot find its anchor. Attach anchorRef to a mounted element before showing this step.`,
      );
    }
  }, [isAnchorResolved, anchorElement, step]);

  return { anchorElement, isAnchorResolved };
}

export { useCoachAnchor };
