import { useCallback, useEffect, useState } from "react";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import { useControllableState } from "../../utils/hooks";
import type { CoachBaseProps, CoachStepItem } from "../Coach.types";

/**
 * Manages Coach tour open/step state, reset-on-close, step navigation, and invalid-step warnings.
 */
function useCoachState(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onFinish,
    step: stepProp,
    defaultStep = 0,
    onStepChange,
    resetOnClose = true,
  }: Pick<
    CoachBaseProps,
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "onFinish"
    | "step"
    | "defaultStep"
    | "onStepChange"
    | "resetOnClose"
  >,
  steps: readonly CoachStepItem[],
) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [uncontrolledStep, setUncontrolledStep] = useState(defaultStep);

  // Reset during render (instead of useEffect) when closing, so re-opening never flashes the previous step.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open && resetOnClose) {
      setUncontrolledStep(defaultStep);
    }
  }

  const activeStepIndex = stepProp ?? uncontrolledStep;
  const currentStep = steps[activeStepIndex];

  useEffect(() => {
    if (!currentStep) {
      consoleWarning(
        `Coach cannot find a step at index ${activeStepIndex} in ${steps.length} steps. Provide a non-empty steps array and a valid step or defaultStep index.`,
      );
    }
  }, [activeStepIndex, currentStep, steps.length]);

  const setStep = useCallback(
    (nextStep: number) => {
      if (stepProp === undefined) {
        setUncontrolledStep(nextStep);
      }
      onStepChange?.(nextStep);
    },
    [stepProp, onStepChange],
  );

  const endTour = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const goToNextStep = useCallback(() => {
    if (activeStepIndex === steps.length - 1) {
      onFinish?.();
      endTour();
      return;
    }
    setStep(activeStepIndex + 1);
  }, [activeStepIndex, endTour, onFinish, setStep, steps.length]);

  const goToPreviousStep = useCallback(() => {
    if (activeStepIndex > 0) {
      setStep(activeStepIndex - 1);
    }
  }, [activeStepIndex, setStep]);

  return {
    open,
    setOpen,
    activeStepIndex,
    currentStep,
    endTour,
    goToNextStep,
    goToPreviousStep,
  };
}

export { useCoachState };
