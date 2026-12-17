import type { Placement } from "@floating-ui/react-dom";
import type React from "react";
import type { ComponentTranslation } from "../utils/i18n/i18n.types";

type CoachBeaconPlacement = "top" | "bottom" | "left" | "right";
type CoachAnchorElement = HTMLElement | null | (() => HTMLElement | null);

interface CoachStepContentContext {
  /** Zero-based index of the active step. */
  index: number;
  /** Number of steps in the current sequence. */
  totalSteps: number;
  /** Whether the active step is the first in the sequence. */
  isFirst: boolean;
  /** Whether the active step is the last in the sequence. */
  isLast: boolean;
}

type CoachStepContent =
  React.ReactNode | ((context: CoachStepContentContext) => React.ReactNode);

type CoachStepBase = {
  /**
   * Optional identifier for the coach step. Provide a unique id when the steps
   * array can change while the tour is open to preserve focus behavior.
   */
  id?: string;
  /**
   * Updates sizing used internally in component-layout.
   * @default "medium"
   */
  size?: "medium" | "small";
  /**
   * Width of the coach step.
   * @default "medium"
   */
  width?: "medium" | "small";

  /**
   * Description content for the coach step.
   */
  description?: React.ReactNode;
  /**
   * Image content for the coach step.
   */
  image?: React.ReactNode;

  /**
   * Overrides `aria-labelledby` on the step container.
   * If omitted, defaults to the ID of `<Coach.Title>`.
   */
  "aria-labelledby"?: string;
} & (
  | {
      /**
       * Title content for the default layout. Required unless `content` always
       * provides custom content.
       */
      title: React.ReactNode;
      /**
       * Replaces the default step layout with custom content.
       * Set a React node or a callback receiving the step position (`index`,
       * `totalSteps`, `isFirst` and `isLast`).
       *
       * `null`, `undefined` and boolean results use the default layout.
       */
      content?: CoachStepContent;
    }
  | {
      /**
       * Title content for the default layout. Required unless `content` always
       * provides custom content.
       */
      title?: React.ReactNode;
      /**
       * Replaces the default step layout with custom content.
       * Set a React node or a callback receiving the step position (`index`,
       * `totalSteps`, `isFirst` and `isLast`).
       */
      content:
        | Exclude<React.ReactNode, null | undefined | boolean>
        | ((
            context: CoachStepContentContext,
          ) => Exclude<React.ReactNode, null | undefined | boolean>);
    }
);

interface CoachDialogStep {
  /**
   * Dialog type coach step.
   */
  type: "dialog";
}

interface CoachAnchorStep {
  /**
   * Anchor type coach step.
   */
  type: "anchor";
  /**
   * Element the step points to, or a getter such as `() => targetRef.current`.
   * A getter is evaluated after commit when the step becomes active or the
   * getter changes. While the result is `null`, the step is shown as a centered dialog.
   */
  anchorEl: CoachAnchorElement;

  /**
   * Side of the anchor element where the beacon is shown while the step is open.
   * The popup is placed next to the beacon, with an arrow pointing to it.
   * Defaults to the side of `placement`, or `"right"`.
   */
  beaconPlacement?: CoachBeaconPlacement;
  /**
   * Distance in pixels to move the beacon outwards from the anchor's edge.
   * @default 0
   */
  beaconOffset?: number;
  /**
   * Placement of the popup relative to the beacon.
   * Flips to another side of the beacon when there is not enough space.
   * Defaults to `beaconPlacement`.
   */
  placement?: Placement;
  /**
   * Distance in pixels between the beacon and the tip of the popup arrow.
   * @default 4
   */
  offset?: number;
}

type CoachStepTarget = CoachDialogStep | CoachAnchorStep;

type CoachStepItem = CoachStepBase & CoachStepTarget;

interface CoachProps {
  /**
   * Steps shown in sequence. For a single coachmark, pass a one-item array.
   */
  steps: CoachStepItem[];
  /**
   * Zero-based index of the active step, or `null` when the tour is closed.
   * When omitted, the active step is managed internally.
   */
  /* TODO: Consider activeStepIndex */
  activeStep?: number | null;
  /**
   * Initial active step when uncontrolled. Use `null` to start closed.
   * @default null
   */
  defaultActiveStep?: number | null;
  /**
   * Called when the active step changes, or when the tour opens or closes.
   * Requests `0` when Coach.Beacon opens the tour and `null` when it closes.
   */
  onActiveStepChange?: (step: number | null) => void;
  /**
   * Called when the final primary button or Coach.NextTrigger on the last step is activated.
   * Not called when dismissed with Escape, Coach.CloseTrigger or by changing activeStep externally.
   */
  onFinish?: () => void;
  /**
   * Translations for Coach buttons, progress, and the beacon: Next, Previous,
   * Close, Finish, current step and open coach.
   */
  translations?: ComponentTranslation<"Coach">;
  /**
   * Content rendered outside the popup, such as Coach.Beacon.
   * Provide custom step content through `steps[].content`.
   */
  children?: React.ReactNode;
}

export type {
  CoachAnchorElement,
  CoachAnchorStep,
  CoachBeaconPlacement,
  CoachDialogStep,
  CoachProps,
  CoachStepBase,
  CoachStepContent,
  CoachStepContentContext,
  CoachStepItem,
  CoachStepTarget,
};
