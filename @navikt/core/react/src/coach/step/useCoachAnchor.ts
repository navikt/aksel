import { useEffect, useState } from "react";
import { useClientLayoutEffect } from "../../utils-external";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { CoachStepItem } from "../Coach.types";

/**
 * Resolves the active step's anchor element, scrolls it into view, and warns if missing.
 */
function useCoachAnchor(step: CoachStepItem, stepIndex: number) {
  const isAnchorStep = step.type === "anchor";
  const key = `${stepIndex}:${step.id}`;

  // Each step stays unresolved until its first commit, so an anchor attached in the same commit
  // (e.g. `<Coach>` rendered before its target) doesn't flash the fallback dialog.
  // Two steps sharing an anchor still cycle through `null`, re-running the scroll below.
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  useClientLayoutEffect(() => {
    setResolvedKey(isAnchorStep ? key : null);
  }, [isAnchorStep, key]);

  const isAnchorResolved = isAnchorStep && resolvedKey === key;
  const anchorElement = isAnchorResolved ? step.anchorEl : null;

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

  // Warn if the current step is an anchor type but its anchor element is not found.
  useEffect(() => {
    if (isAnchorResolved && !anchorElement) {
      consoleWarning(
        `Coach step "${step.id}" cannot find its anchor. Pass a mounted element as anchorEl before showing this step.`,
      );
    }
  }, [isAnchorResolved, anchorElement, step]);

  return { anchorElement, isAnchorResolved };
}

export { useCoachAnchor };
