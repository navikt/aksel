import type React from "react";

function canReceiveFocus(element: Element | null | undefined) {
  if (
    !(element instanceof HTMLElement) ||
    !element.isConnected ||
    element.hidden ||
    element.tabIndex < 0 ||
    element.matches(":disabled")
  ) {
    return false;
  }

  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({ visibilityProperty: true });
  }

  return getComputedStyle(element).display !== "none";
}

function getStepTriggers(
  popup: HTMLElement | null,
  stepId: string | undefined,
) {
  // stepRef is shared across steps, so delayed callbacks (e.g. FocusBoundary microtasks or rapid key presses)
  // can fire while stepRef points to a different step's popup.
  if (!popup || popup.dataset.coachStepId !== stepId) {
    return { nextTrigger: null, previousTrigger: null, closeTrigger: null };
  }

  const nextTriggers = popup.querySelectorAll<HTMLElement>(
    "[data-coach-next-trigger]",
  );
  const previousTriggers = popup.querySelectorAll<HTMLElement>(
    "[data-coach-previous-trigger]",
  );
  const closeTriggers = popup.querySelectorAll<HTMLElement>(
    "[data-coach-close-trigger]",
  );

  // Pick the last match: e.g. the top-bar close button appears before footer triggers,
  // and custom renderStep triggers usually follow defaultContent.
  return {
    nextTrigger: nextTriggers[nextTriggers.length - 1] ?? null,
    previousTrigger: previousTriggers[previousTriggers.length - 1] ?? null,
    closeTrigger: closeTriggers[closeTriggers.length - 1] ?? null,
  };
}

function focusInitialStepTrigger(
  popup: HTMLElement | null,
  stepId: string | undefined,
) {
  if (!popup) {
    return null;
  }

  const { nextTrigger, closeTrigger } = getStepTriggers(popup, stepId);
  const trigger = nextTrigger ?? closeTrigger;

  if (!trigger) {
    return null;
  }

  // Prevent focus from interrupting the smooth scroll to the anchor.
  trigger.focus?.({ preventScroll: true });

  // Return undefined when focus landed inside the popup so Dialog/FocusBoundary don't override it; null falls back to their default initial focus.
  return popup.contains(popup.ownerDocument.activeElement) ? undefined : null;
}

function isArrowNavigationIgnored(event: React.KeyboardEvent<HTMLElement>) {
  const target = event.target;
  // Let editable content and nested widgets handle their own arrow keys first.
  return (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.nativeEvent.isComposing ||
    (target instanceof HTMLElement && target.isContentEditable) ||
    (target instanceof Element &&
      Boolean(
        target.closest(
          'input, textarea, select, [role="textbox"], [role="combobox"]',
        ),
      ))
  );
}

function handleStepArrowKeyDown(
  event: React.KeyboardEvent<HTMLElement>,
  {
    popup,
    stepId,
    stepIndex,
    totalSteps,
  }: {
    popup: HTMLElement | null;
    stepId: string | undefined;
    stepIndex: number;
    totalSteps: number;
  },
) {
  // React events bubble across portals (e.g. a nested Dialog inside a step); ignore targets outside this popup's DOM.
  if (
    !popup ||
    !(event.target instanceof Node) ||
    !popup.contains(event.target) ||
    isArrowNavigationIgnored(event)
  ) {
    return;
  }

  const { nextTrigger, previousTrigger } = getStepTriggers(popup, stepId);

  if (event.key === "ArrowRight" && stepIndex < totalSteps - 1) {
    event.preventDefault();
    nextTrigger?.click?.();
  } else if (event.key === "ArrowLeft" && stepIndex > 0) {
    event.preventDefault();
    previousTrigger?.click?.();
  }
}

export {
  canReceiveFocus,
  focusInitialStepTrigger,
  getStepTriggers,
  handleStepArrowKeyDown,
};
