import type { Placement } from "@floating-ui/react-dom";
import type React from "react";
import type { ComponentTranslation } from "../utils/i18n/i18n.types";

type CoachBeaconPlacement = "top" | "bottom" | "left" | "right";

interface CoachStepBase {
  /**
   * Unique identifier for the coach step.
   */
  id: string;
  /**
   * Updates sub-component padding, Coach.Title font-size and button size.
   * @default "medium"
   */
  size?: "medium" | "small";
  /**
   * Width of the coach step
   * @default "medium"
   */
  width?: "medium" | "small";
  /**
   * Image content for the coach step.
   */
  image?: React.ReactNode;
  /**
   * Title content for the coach step.
   */
  title?: React.ReactNode;
  /**
   * Description content for the coach step.
   */
  description?: React.ReactNode;
  /**
   * Overrides `aria-labelledby` on the step container.
   * If omitted, defaults to the ID of `<Coach.Title>`.
   */
  "aria-labelledby"?: string;
}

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
   * Reference to the anchor element for the anchor type coach step.
   */
  anchorRef: React.RefObject<HTMLElement | null>;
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

interface CoachBaseProps {
  /**
   * Controls whether the tour is open.
   * When omitted, Coach.Beacon opens the tour using internal state.
   */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when Coach.Beacon opens the tour, or when the tour closes.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Called when the final primary button or Coach.NextTrigger on the last step is activated.
   * Not called when dismissed with Escape, Coach.CloseTrigger or by changing open externally.
   */
  onFinish?: () => void;
  /**
   * Active step index when controlled.
   */
  step?: number;
  /**
   * Initial active step index when uncontrolled.
   * @default 0
   */
  defaultStep?: number;
  /**
   * Called when the active step changes.
   */
  onStepChange?: (step: number) => void;
  /**
   * Resets the uncontrolled step to `defaultStep` when the tour closes.
   * Set to `false` to resume from the last active step when reopened.
   * Has no effect when `step` is controlled.
   * @default true
   */
  resetOnClose?: boolean;
  /**
   * Translations for buttons in the coach component: Next, Previous, Close.
   */
  translations?: ComponentTranslation<"Coach">;
  /**
   * Content rendered outside the popup, such as Coach.Beacon.
   * Provide step content through props or renderStep instead.
   */
  children?: React.ReactNode;
  /**
   * Custom render function for each coach step.
   * Return `defaultContent` or `undefined` to keep standard layout for that step.
   * Return `null` to hide the step popup completely (the consumer must advance or close the tour).
   */
  renderStep?: (
    step: {
      id: string;
      title?: React.ReactNode;
      description?: React.ReactNode;
      image?: React.ReactNode;
    },
    context: {
      defaultContent: React.ReactNode;
      index: number;
      totalSteps: number;
      stepType: "dialog" | "anchor";
      isFirst: boolean;
      isLast: boolean;
    },
  ) => React.ReactNode | undefined | null;
}

interface CoachTourProps extends CoachBaseProps {
  /**
   * Steps shown in sequence.
   */
  steps: readonly CoachStepItem[];
  type?: never;
  id?: never;
  title?: never;
  description?: never;
  image?: never;
  size?: never;
  width?: never;
  anchorRef?: never;
  beaconPlacement?: never;
  beaconOffset?: never;
  placement?: never;
  offset?: never;
  "aria-labelledby"?: never;
}

type CoachSingleStepProps = CoachBaseProps &
  (Omit<CoachStepBase, "id"> & {
    /**
     * Unique identifier for the coach step.
     * @default "step-1"
     */
    id?: string;
  }) &
  CoachStepTarget & {
    steps?: never;
  };

type CoachProps = CoachTourProps | CoachSingleStepProps;

export type {
  CoachAnchorStep,
  CoachBaseProps,
  CoachBeaconPlacement,
  CoachDialogStep,
  CoachProps,
  CoachSingleStepProps,
  CoachStepBase,
  CoachStepItem,
  CoachStepTarget,
  CoachTourProps,
};
