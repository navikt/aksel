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
import { CoachBeacon } from "../beacon/CoachBeacon";
import { CoachDescription } from "../description/CoachDescription";
import { CoachFooter } from "../footer/CoachFooter";
import { CoachImage } from "../image/CoachImage";
import { CoachProgress } from "../progress/CoachProgress";
import { CoachStepRendererInternal } from "../step/CoachStepRendererInternal";
import { CoachTitle } from "../title/CoachTitle";
import { CoachCloseTrigger } from "../trigger/CoachCloseTrigger";
import { CoachNextTrigger } from "../trigger/CoachNextTrigger";
import { CoachPreviousTrigger } from "../trigger/CoachPreviousTrigger";
import { CoachContextProvider } from "./CoachRoot.context";
import { useCoachReturnFocus } from "./useCoachReturnFocus";
import { useCoachState } from "./useCoachState";

const CoachRoot = (props: CoachProps) => {
  const {
    activeStep,
    setActiveStep,
    currentStep,
    endTour,
    goToNextStep,
    goToPreviousStep,
  } = useCoachState(props);

  /**
   * Of currentStep does not resolve, we treat the tour as closed.
   */
  const open = currentStep !== undefined;
  const openTour = useCoachReturnFocus({ open, setActiveStep });
  const [titleId, setTitleId] = useState<string>();

  return (
    <CoachContextProvider
      showTour={open}
      openTour={openTour}
      currentStepSize={currentStep?.size ?? "medium"}
      onClose={endTour}
      currentStep={currentStep ?? null}
      currentStepIndex={activeStep ?? 0}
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
 * const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
 *
 * <Coach
 *   steps={[
 *     { id: "welcome", type: "dialog", title: "Welcome!" },
 *     { id: "start", type: "anchor", anchorEl: buttonEl, title: "Start here." },
 *   ]}
 * >
 *   <Button ref={setButtonEl}>Start</Button>
 *   <Coach.Beacon anchorEl={buttonEl} />
 * </Coach>
 * ```
 */
const Coach = Object.assign(CoachRoot, {
  /**
   * @see 🏷️ {@link CoachTitle.Props}
   */
  Title: CoachTitle,
  /**
   * @see 🏷️ {@link CoachDescription.Props}
   */
  Description: CoachDescription,
  /**
   * @see 🏷️ {@link CoachCloseTrigger.Props}
   */
  CloseTrigger: CoachCloseTrigger,
  /**
   * @see 🏷️ {@link CoachProgress.Props}
   */
  Progress: CoachProgress,
  /**
   * @see 🏷️ {@link CoachNextTrigger.Props}
   */
  NextTrigger: CoachNextTrigger,
  /**
   * @see 🏷️ {@link CoachPreviousTrigger.Props}
   */
  PreviousTrigger: CoachPreviousTrigger,
  /**
   * @see 🏷️ {@link CoachFooter.Props}
   */
  Footer: CoachFooter,
  /**
   * @see 🏷️ {@link CoachImage.Props}
   */
  Image: CoachImage,
  /**
   * @see 🏷️ {@link CoachBeacon.Props}
   */
  Beacon: CoachBeacon,
});

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace Coach {
  export type Props = CoachProps;
  export type AnchorStep = CoachAnchorStep;
  export type DialogStep = CoachDialogStep;
  export type StepBase = CoachStepBase;
  export type StepContent = CoachStepContent;
  export type StepContentContext = CoachStepContentContext;
  export type StepItem = CoachStepItem;
  export type StepTarget = CoachStepTarget;

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Title {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachTitle.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Description {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachDescription.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Footer {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachFooter.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Image {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachImage.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Progress {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachProgress.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace CloseTrigger {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachCloseTrigger.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace NextTrigger {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachNextTrigger.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace PreviousTrigger {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachPreviousTrigger.Props;
  }

  // oxlint-disable-next-line typescript/no-namespace -- namespace merges sub-component types with Coach
  export namespace Beacon {
    // oxlint-disable-next-line no-shadow -- intentional namespace re-export
    export type Props = CoachBeacon.Props;
  }
}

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
  CoachTitle,
};
