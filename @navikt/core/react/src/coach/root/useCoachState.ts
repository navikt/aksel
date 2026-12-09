import { useCallback, useEffect } from "react";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import { useControllableState } from "../../utils/hooks";
import type { CoachProps } from "../Coach.types";

/**
 * Manages Coach active-step state, navigation, and invalid-step warnings.
 */
function useCoachState({
  steps,
  activeStep: activeStepProp,
  defaultActiveStep = null,
  onActiveStepChange,
  onFinish,
}: CoachProps) {
  const [activeStep, setActiveStep] = useControllableState({
    value: activeStepProp,
    defaultValue: defaultActiveStep,
    onChange: onActiveStepChange,
  });
  const currentStep = activeStep === null ? undefined : steps[activeStep];

  useEffect(() => {
    if (activeStep !== null && !currentStep) {
      consoleWarning(
        `Coach cannot find a step at index ${activeStep} in ${steps.length} steps. Provide a non-empty steps array and a valid activeStep or defaultActiveStep index.`,
      );
    }
  }, [activeStep, currentStep, steps.length]);

  const endTour = useCallback(() => {
    setActiveStep(null);
  }, [setActiveStep]);

  const goToNextStep = useCallback(() => {
    if (activeStep === null) {
      return;
    }
    if (activeStep === steps.length - 1) {
      onFinish?.();
      endTour();
      return;
    }
    setActiveStep(activeStep + 1);
  }, [activeStep, endTour, onFinish, setActiveStep, steps.length]);

  const goToPreviousStep = useCallback(() => {
    if (activeStep !== null && activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  }, [activeStep, setActiveStep]);

  return {
    activeStep,
    setActiveStep,
    currentStep,
    endTour,
    goToNextStep,
    goToPreviousStep,
  };
}

export { useCoachState };
