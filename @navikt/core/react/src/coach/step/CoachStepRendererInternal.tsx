import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dialog } from "../../dialog";
import { useModalContext } from "../../modal/root/ModalRoot.context";
import { Portal } from "../../portal";
import { DismissableLayer } from "../../utils/components/dismissablelayer/DismissableLayer";
import { FocusBoundary } from "../../utils/components/focus-boundary/FocusBoundary";
import { FocusGuards } from "../../utils/components/focus-guards/FocusGuards";
import { useMergeRefs } from "../../utils/hooks";
import type { CoachBaseProps, CoachStepItem } from "../Coach.types";
import { CoachAnchor } from "../anchor/CoachAnchor";
import {
  focusInitialStepTrigger,
  handleStepArrowKeyDown,
} from "../helpers/focus";
import { resolveAnchorPlacements } from "../helpers/positioning";
import { missingTriggersWarning } from "../helpers/warnings";
import { useCoachContext } from "../root/CoachRoot.context";
import { CoachDefaultStepInternal } from "./CoachDefaultStepInternal";
import { useCoachAnchor } from "./useCoachAnchor";

// Coach restores focus itself when the tour closes, so step changes don't move focus.
const disableReturnFocus = () => undefined;

interface CoachStepRendererInternalProps {
  step: CoachStepItem;
  renderStep?: CoachBaseProps["renderStep"];
}

const CoachStepRendererInternal = ({
  step,
  renderStep,
}: CoachStepRendererInternalProps) => {
  const {
    currentStepIndex: stepIndex,
    currentStepSize: stepSize,
    totalSteps,
    titleId,
    onClose,
  } = useCoachContext();
  const modalContext = useModalContext(false);
  const { anchorElement, isAnchorResolved } = useCoachAnchor(step, stepIndex);

  // Keep both a ref (for synchronous focus/key callbacks during mount) and state (so the warning effect re-runs when attached).
  const [stepElement, setStepElement] = useState<HTMLElement | null>(null);
  const stepRef = useRef<HTMLElement | null>(null);
  const mergedStepRef = useMergeRefs(stepRef, setStepElement);

  useEffect(() => {
    missingTriggersWarning(stepIndex, totalSteps, step, stepElement);
  }, [stepIndex, totalSteps, step, stepElement]);

  const handleEscapeKeyDown = (event: Event) => {
    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    onClose();
  };

  const handleArrowKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    handleStepArrowKeyDown(event, {
      popup: stepRef.current,
      stepId: step.id,
      stepIndex,
      totalSteps,
    });
  };

  const getInitialFocus = useCallback(
    () => focusInitialStepTrigger(stepRef.current, step.id),
    [step.id],
  );

  const defaultStepContent = <CoachDefaultStepInternal step={step} />;

  const renderedStep = renderStep?.(
    {
      id: step.id,
      title: step.title,
      description: step.description,
      image: step.image,
    },
    {
      defaultContent: defaultStepContent,
      index: stepIndex,
      totalSteps,
      stepType: step.type,
      isFirst: stepIndex === 0,
      isLast: stepIndex === totalSteps - 1,
    },
  );

  const stepContent =
    renderedStep === undefined ? defaultStepContent : renderedStep;

  if (stepContent === null) {
    return null;
  }

  const stepWidth = step.width ?? "medium";
  const labelledBy = step["aria-labelledby"] ?? titleId;

  // Anchor steps fall back to a centered Dialog if the ref is still empty after commit (so the tour isn't stuck).
  // While `!isAnchorResolved` (first render of an anchor step, e.g. <Coach> before its anchor), we return null below to avoid flashing a Dialog.
  if (step.type === "dialog" || (isAnchorResolved && !anchorElement)) {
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
          // Key by step.id so the focus boundary remounts and moves initial focus on each step change.
          key={step.id}
          // Keep focus trapped without locking scroll, so dialog-to-anchor transitions can scroll freely.
          modal="trap-focus"
          withBackdrop
          ref={mergedStepRef}
          data-coach-step-id={step.id}
          initialFocusTo={getInitialFocus}
          returnFocusTo={disableReturnFocus}
          onKeyDown={handleArrowKeyDown}
          width={stepWidth}
          aria-labelledby={labelledBy}
          closeOnOutsideClick={false}
        >
          <Dialog.Body
            className="aksel-coach__dialog-body"
            data-coach-step-size={stepSize}
          >
            {stepContent}
          </Dialog.Body>
        </Dialog.Popup>
      </Dialog>
    );
  }

  if (step.type === "anchor" && anchorElement) {
    return (
      // Key by step.id so FocusBoundary remounts and re-runs initialFocus when moving between anchor steps.
      <Portal key={step.id} rootElement={modalContext?.modalRef.current}>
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
            >
              <CoachAnchor
                ref={mergedStepRef}
                anchor={anchorElement}
                {...resolveAnchorPlacements(step)}
                beaconOffset={step.beaconOffset ?? 0}
                offset={step.offset ?? 4}
                data-coach-step-id={step.id}
                onKeyDown={handleArrowKeyDown}
                role="dialog"
                aria-labelledby={labelledBy}
                aria-modal={true}
              >
                <div
                  className="aksel-coach__anchor-content"
                  data-coach-step-size={stepSize}
                  data-coach-step-width={stepWidth}
                >
                  {stepContent}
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
