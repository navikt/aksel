import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { CoachStepItem } from "../Coach.types";

function missingTriggersWarning(
  activeStepIndex: number,
  stepsLength: number,
  currentStep: CoachStepItem,
  container: HTMLElement | null,
  stepId: string,
) {
  // Ignore detached popups and the previous step's popup during transitions.
  if (
    !container?.isConnected ||
    container.getAttribute("data-coach-step-id") !== stepId
  ) {
    return;
  }

  const hasNextTrigger = Boolean(
    container.querySelector("[data-coach-next-trigger]"),
  );
  const hasPreviousTrigger = Boolean(
    container.querySelector("[data-coach-previous-trigger]"),
  );
  const hasCloseTrigger = Boolean(
    container.querySelector(
      "[data-coach-close-trigger]:not([data-coach-top-close-trigger])",
    ),
  );

  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === stepsLength - 1;
  const stepLabel =
    currentStep.id === undefined
      ? `Step ${activeStepIndex + 1}`
      : `Step "${currentStep.id}"`;

  if (!isLastStep && !hasNextTrigger) {
    consoleWarning(
      `${stepLabel} is missing a <Coach.NextTrigger>. Steps that are not the last step should have a next trigger to allow navigation.`,
    );
  }

  if (!isFirstStep && !hasPreviousTrigger) {
    consoleWarning(
      `${stepLabel} is missing a <Coach.PreviousTrigger>. Steps that are not the first step should have a previous trigger to allow navigation.`,
    );
  }

  if (isLastStep && !hasNextTrigger && !hasCloseTrigger) {
    consoleWarning(
      `${stepLabel} is missing a <Coach.NextTrigger> or <Coach.CloseTrigger>. The last step should have a next trigger to finish or a close trigger to dismiss the tour.`,
    );
  }
}

export { missingTriggersWarning };
