import React, { useState } from "react";
import type {
  CoachAnchorStep,
  CoachDialogStep,
  CoachProps,
  CoachStepBase,
  CoachStepContent,
  CoachStepContentContext,
  CoachStepItem,
  CoachStepTarget,
} from "../Coach.types";
import { CoachBeacon, type CoachBeaconProps } from "../beacon/CoachBeacon";
import {
  CoachDescription,
  type CoachDescriptionProps,
} from "../description/CoachDescription";
import { CoachFooter, type CoachFooterProps } from "../footer/CoachFooter";
import { CoachImage, type CoachImageProps } from "../image/CoachImage";
import {
  CoachProgress,
  type CoachProgressProps,
} from "../progress/CoachProgress";
import { CoachStep, type CoachStepProps } from "../step/CoachStep";
import { CoachStepRendererInternal } from "../step/CoachStepRendererInternal";
import { CoachTitle, type CoachTitleProps } from "../title/CoachTitle";
import {
  CoachCloseTrigger,
  type CoachCloseTriggerProps,
} from "../trigger/CoachCloseTrigger";
import {
  CoachNextTrigger,
  type CoachNextTriggerProps,
} from "../trigger/CoachNextTrigger";
import {
  CoachPreviousTrigger,
  type CoachPreviousTriggerProps,
} from "../trigger/CoachPreviousTrigger";
import { CoachContextProvider } from "./CoachRoot.context";
import { useCoachReturnFocus } from "./useCoachReturnFocus";
import { useCoachState } from "./useCoachState";

const CoachRoot = (props: CoachProps) => {
  const {
    open,
    setOpen,
    activeStepIndex,
    currentStep,
    endTour,
    goToNextStep,
    goToPreviousStep,
  } = useCoachState(props);
  const openTour = useCoachReturnFocus({ open, setOpen });
  const [titleId, setTitleId] = useState<string>();

  return (
    <CoachContextProvider
      showTour={open}
      openTour={openTour}
      currentStepSize={currentStep?.size ?? "medium"}
      onClose={endTour}
      currentStep={currentStep ?? null}
      currentStepIndex={activeStepIndex}
      totalSteps={props.steps.length}
      goToNextStep={goToNextStep}
      goToPreviousStep={goToPreviousStep}
      titleId={titleId}
      setTitleId={setTitleId}
      coachTranslations={props.translations}
    >
      {props.children}
      {open && currentStep && <CoachStepRendererInternal step={currentStep} />}
    </CoachContextProvider>
  );
};

/**
 * Guides the user through a sequence of steps, anchored to elements or shown as dialogs.
 *
 * @see 🏷️ {@link CoachProps}
 * @example
 * ```tsx
 * <Coach
 *   steps={[
 *     { id: "welcome", type: "dialog", title: "Welcome!" },
 *     { id: "start", type: "anchor", anchorRef: buttonRef, title: "Start here." },
 *   ]}
 * >
 *   <Button ref={buttonRef}>Start</Button>
 *   <Coach.Beacon anchorRef={buttonRef} />
 * </Coach>
 * ```
 */
const Coach = Object.assign(CoachRoot, {
  /**
   * @see 🏷️ {@link CoachStepProps}
   */
  Step: CoachStep,
  /**
   * @see 🏷️ {@link CoachTitleProps}
   */
  Title: CoachTitle,
  /**
   * @see 🏷️ {@link CoachDescriptionProps}
   */
  Description: CoachDescription,
  /**
   * @see 🏷️ {@link CoachCloseTriggerProps}
   */
  CloseTrigger: CoachCloseTrigger,
  /**
   * @see 🏷️ {@link CoachProgressProps}
   */
  Progress: CoachProgress,
  /**
   * @see 🏷️ {@link CoachNextTriggerProps}
   */
  NextTrigger: CoachNextTrigger,
  /**
   * @see 🏷️ {@link CoachPreviousTriggerProps}
   */
  PreviousTrigger: CoachPreviousTrigger,
  /**
   * @see 🏷️ {@link CoachFooterProps}
   */
  Footer: CoachFooter,
  /**
   * @see 🏷️ {@link CoachImageProps}
   */
  Image: CoachImage,
  /**
   * @see 🏷️ {@link CoachBeaconProps}
   */
  Beacon: CoachBeacon,
});

export {
  Coach,
  CoachBeacon,
  CoachCloseTrigger,
  CoachDescription,
  CoachFooter,
  CoachImage,
  CoachNextTrigger,
  CoachPreviousTrigger,
  CoachProgress,
  CoachStep,
  CoachTitle,
};

export type {
  CoachAnchorStep,
  CoachBeaconProps,
  CoachCloseTriggerProps,
  CoachDescriptionProps,
  CoachDialogStep,
  CoachFooterProps,
  CoachImageProps,
  CoachNextTriggerProps,
  CoachPreviousTriggerProps,
  CoachProgressProps,
  CoachProps,
  CoachStepBase,
  CoachStepContent,
  CoachStepContentContext,
  CoachStepItem,
  CoachStepProps,
  CoachStepTarget,
  CoachTitleProps,
};
