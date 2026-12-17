import { useCallback, useRef } from "react";
import { useClientLayoutEffect } from "../../utils-external";
import { canReceiveFocus } from "../helpers/focus";
import type { CoachTourTrigger } from "./CoachRoot.context";

/**
 * Tracks the element that opened the tour and restores focus when the tour closes or unmounts.
 */
function useCoachReturnFocus({
  open,
  setActiveStepIndex,
}: {
  open: boolean;
  setActiveStepIndex: (step: number | null) => void;
}) {
  const pendingTriggerRef = useRef<CoachTourTrigger | null>(null);

  // Keep the Beacon opener for delayed controlled starts, but drop it if the user moves on before the tour opens.
  useClientLayoutEffect(() => {
    const clearPendingTrigger = (event: Event) => {
      const trigger = pendingTriggerRef.current;
      const target = event.target;
      if (!trigger || trigger.element?.hidden) {
        return;
      }

      if (
        trigger.element &&
        target instanceof HTMLElement &&
        trigger.element.contains(target)
      ) {
        return;
      }

      pendingTriggerRef.current = null;
    };

    document.addEventListener("pointerdown", clearPendingTrigger, true);
    document.addEventListener("focusin", clearPendingTrigger, true);

    return () => {
      document.removeEventListener("pointerdown", clearPendingTrigger, true);
      document.removeEventListener("focusin", clearPendingTrigger, true);
    };
  }, []);

  const openTour = useCallback(
    (trigger?: CoachTourTrigger) => {
      const nextTrigger = trigger ?? null;
      pendingTriggerRef.current = nextTrigger;
      setActiveStepIndex(0);
    },
    [setActiveStepIndex],
  );

  // Restore focus when the tour closes (or unmounts while open): beacon first, then its anchor, then the element focused before opening.
  useClientLayoutEffect(() => {
    if (!open) {
      return;
    }

    const trigger = pendingTriggerRef.current;
    // FocusBoundary defers initial focus to a microtask, so activeElement is still the opener here.
    const previous = document.activeElement;
    pendingTriggerRef.current = null;

    return () => {
      // Wait for commit: during cleanup the popup still holds focus and Coach.Beacon is still `hidden`.
      queueMicrotask(() => {
        const active = document.activeElement;
        // Don't steal focus if it already moved somewhere meaningful.
        if (active && active !== document.body) {
          return;
        }

        const target = [
          trigger?.element,
          // oxlint-disable-next-line react-hooks/exhaustive-deps -- Read the anchor at close time, since it may have remounted while the tour was open.
          trigger?.anchorElRef?.current,
          previous,
        ].find(canReceiveFocus);
        (target as HTMLElement | undefined)?.focus({ preventScroll: false });
      });
    };
  }, [open]);

  return openTour;
}

export { useCoachReturnFocus };
