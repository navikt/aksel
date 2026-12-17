import { useCallback, useEffect } from "react";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import { useControllableState } from "../../utils/hooks";
import type { CoachProps } from "../Coach.types";

/**
 * Manages Coach active-step state, navigation, and invalid-step warnings.
 */
function useCoachState({
  steps,
  activeStepIndex: activeStepIndexProp,
  defaultActiveStepIndex = null,
  onActiveStepIndexChange,
  onFinish,
}: CoachProps) {
  const [activeStepIndex, setActiveStepIndex] = useControllableState({
    value: activeStepIndexProp,
    defaultValue: defaultActiveStepIndex,
    onChange: onActiveStepIndexChange,
  });
  const currentStep =
    activeStepIndex === null ? undefined : steps[activeStepIndex];

  useEffect(() => {
    if (activeStepIndex !== null && !currentStep) {
      consoleWarning(
        `Coach cannot find a step at index ${activeStepIndex} in ${steps.length} steps. Provide a non-empty steps array and a valid activeStepIndex or defaultActiveStepIndex.`,
      );
    }
  }, [activeStepIndex, currentStep, steps.length]);

  const endTour = useCallback(() => {
    setActiveStepIndex(null);
  }, [setActiveStepIndex]);

  const goToNextStep = useCallback(() => {
    if (activeStepIndex === null) {
      return;
    }
    if (activeStepIndex === steps.length - 1) {
      onFinish?.();
      endTour();
      return;
    }
    setActiveStepIndex(activeStepIndex + 1);
  }, [activeStepIndex, endTour, onFinish, setActiveStepIndex, steps.length]);

  const goToPreviousStep = useCallback(() => {
    if (activeStepIndex !== null && activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  }, [activeStepIndex, setActiveStepIndex]);

  return {
    activeStepIndex,
    setActiveStepIndex,
    currentStep,
    endTour,
    goToNextStep,
    goToPreviousStep,
  };
}

export { useCoachState };
