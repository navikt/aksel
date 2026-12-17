import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dialog } from "../../dialog";
import { useModalContext } from "../../modal/root/ModalRoot.context";
import { Portal } from "../../portal";
import { DismissableLayer } from "../../utils/components/dismissablelayer/DismissableLayer";
import { FocusBoundary } from "../../utils/components/focus-boundary/FocusBoundary";
import { FocusGuards } from "../../utils/components/focus-guards/FocusGuards";
import { useMergeRefs } from "../../utils/hooks";
import type { CoachStepContentContext, CoachStepItem } from "../Coach.types";
import { CoachAnchor } from "../anchor/CoachAnchor";
import { focusInitialStepTrigger } from "../helpers/focus";
import { resolveAnchorPlacements } from "../helpers/positioning";
import { missingTriggersWarning } from "../helpers/warnings";
import { useCoachContext } from "../root/CoachRoot.context";
import { CoachDefaultStepInternal } from "./CoachDefaultStepInternal";
import { useCoachAnchor } from "./useCoachAnchor";

// Coach restores focus itself when the tour closes, so step changes don't move focus.
const disableReturnFocus = () => undefined;

interface CoachStepRendererInternalProps {
  step: CoachStepItem;
}

const CoachStepRendererInternal = ({
  step,
}: CoachStepRendererInternalProps) => {
  const {
    currentStepIndex: stepIndex,
    currentStepSize: stepSize,
    totalSteps,
    titleId,
    onClose,
  } = useCoachContext();
  const stepId = step.id === undefined ? `index:${stepIndex}` : `id:${step.id}`;
  const modalContext = useModalContext(false);
  const { anchor } = step;
  // `nodeType` also recognizes elements from another window.
  //  `anchor: buttonEl` → has nodeType, so it’s treated as a DOM element.
  const hasAnchorOptions =
    anchor !== null && typeof anchor === "object" && !("nodeType" in anchor);
  const anchorOptions = hasAnchorOptions ? anchor : undefined;
  const { anchorElement, isAnchorResolved } = useCoachAnchor(
    hasAnchorOptions ? anchor.element : anchor,
    stepId,
  );

  // Keep both a ref (for synchronous focus/key callbacks during mount) and state (so the warning effect re-runs when attached).
  const [stepElement, setStepElement] = useState<HTMLElement | null>(null);
  const stepRef = useRef<HTMLElement | null>(null);
  const mergedStepRef = useMergeRefs(stepRef, setStepElement);
  const [stepContentRoot, setStepContentRoot] = useState<HTMLElement | null>(
    null,
  );

  useEffect(() => {
    missingTriggersWarning(stepIndex, totalSteps, step, stepElement, stepId);
  }, [stepIndex, totalSteps, step, stepElement, stepId]);

  const handleEscapeKeyDown = (event: Event) => {
    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    onClose();
  };

  const getInitialFocus = useCallback(
    () => focusInitialStepTrigger(stepRef.current, stepId),
    [stepId],
  );

  const contentContext: CoachStepContentContext = {
    index: stepIndex,
    totalSteps,
    isFirst: stepIndex === 0,
    isLast: stepIndex === totalSteps - 1,
  };

  const renderedContent =
    typeof step.content === "function"
      ? step.content(contentContext)
      : step.content;
  const hasCustomContent =
    renderedContent != null && typeof renderedContent !== "boolean";
  const stepContent = hasCustomContent ? (
    renderedContent
  ) : (
    <CoachDefaultStepInternal step={step} />
  );

  /**
   * Rendering custom content inside Portal allows us the defined rootElement to be used as the portal container.
   * This ensures that the custom content (e.g., tooltips, popovers) is rendered within the correct container, allowing for proper focus management and interaction.
   */
  const renderedStepContent = hasCustomContent ? (
    <Portal rootElement={stepContentRoot}>{stepContent}</Portal>
  ) : (
    stepContent
  );

  const stepWidth = step.width ?? "medium";
  const labelledBy = step["aria-labelledby"] ?? titleId;
  const ariaLabel =
    hasCustomContent && labelledBy === undefined ? step.title : undefined;

  // Anchor steps fall back to a centered Dialog if the ref is still empty after commit (so the tour isn't stuck).
  // While `!isAnchorResolved` (first render of an anchor step, e.g. <Coach> before its anchor), we return null below to avoid flashing a Dialog.
  if (anchor === undefined || (isAnchorResolved && !anchorElement)) {
    return (
      <Dialog
        open={true}
        size={stepSize}
        onOpenChange={(_open, event) => {
          if (event.type === "keydown") {
            handleEscapeKeyDown(event);
          }
        }}
      >
        <Dialog.Popup
          // Key by step identity so the focus boundary remounts on each step change.
          key={stepId}
          // Keep focus trapped without locking scroll, so dialog-to-anchor transitions can scroll freely.
          modal="trap-focus"
          withBackdrop
          ref={mergedStepRef}
          data-coach-step-id={stepId}
          initialFocusTo={getInitialFocus}
          returnFocusTo={disableReturnFocus}
          width={stepWidth}
          aria-labelledby={labelledBy}
          aria-label={ariaLabel}
          closeOnOutsideClick={false}
        >
          <Dialog.Body
            className="aksel-coach__dialog-body"
            data-coach-step-size={stepSize}
            ref={hasCustomContent ? setStepContentRoot : undefined}
          >
            {renderedStepContent}
          </Dialog.Body>
        </Dialog.Popup>
      </Dialog>
    );
  }

  if (anchorElement) {
    return (
      // Key by step identity so FocusBoundary remounts and re-runs initialFocus when moving between anchor steps.
      <Portal
        key={stepId}
        className="aksel-coach__portal"
        rootElement={modalContext?.modalRef.current}
      >
        <FocusGuards>
          <FocusBoundary
            loop
            trapped
            modal
            initialFocus={getInitialFocus}
            returnFocus={false}
          >
            <DismissableLayer
              asChild
              onEscapeKeyDown={handleEscapeKeyDown}
              safeZone={{ anchor: anchorElement }}
              onDismiss={() => onClose()}
            >
              <CoachAnchor
                ref={mergedStepRef}
                anchor={anchorElement}
                {...resolveAnchorPlacements(anchorOptions ?? {})}
                beaconOffset={anchorOptions?.beaconOffset ?? 0}
                offset={anchorOptions?.offset ?? 4}
                data-coach-step-id={stepId}
                role="dialog"
                aria-labelledby={labelledBy}
                aria-label={ariaLabel}
                aria-modal={true}
              >
                <div
                  className="aksel-coach__anchor-content"
                  data-coach-step-size={stepSize}
                  data-coach-step-width={stepWidth}
                  ref={hasCustomContent ? setStepContentRoot : undefined}
                >
                  {renderedStepContent}
                </div>
              </CoachAnchor>
            </DismissableLayer>
          </FocusBoundary>
        </FocusGuards>
      </Portal>
    );
  }

  return null;
};

export { CoachStepRendererInternal };
export type { CoachStepRendererInternalProps };
