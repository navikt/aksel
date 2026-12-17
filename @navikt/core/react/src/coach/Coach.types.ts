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

interface CoachStepAnchor {
  /**
   * Element the step points to, or a getter such as `() => targetRef.current`.
   */
  element: CoachAnchorElement;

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

interface CoachStepItem {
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
   * Title shown in the default layout. Custom content without `Coach.Title`
   * uses this text as the accessible name unless `aria-labelledby` is set.
   */
  title: string;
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
   * If omitted, uses the ID of `Coach.Title` when rendered.
   */
  "aria-labelledby"?: string;
  /**
   * Replaces the default step layout with custom content.
   * Set a React node or a callback receiving the step position (`index`,
   * `totalSteps`, `isFirst` and `isLast`).
   *
   * `null`, `undefined` and boolean results use the default layout.
   */
  content?: CoachStepContent;
  /**
   * Element the step points to, a getter such as `() => targetRef.current`,
   * or an object with `element` and optional positioning settings.
   * Getters run after commit when the step becomes active or the getter changes.
   * The step is shown as a centered dialog if omitted or the element resolves to `null`.
   */
  anchor?: CoachAnchorElement | CoachStepAnchor;
}

interface CoachProps {
  /**
   * Steps shown in sequence. For a single coachmark, pass a one-item array.
   */
  steps: CoachStepItem[];
  /**
   * Zero-based index of the active step, or `null` when the tour is closed.
   * When omitted, the active step is managed internally.
   */
  activeStepIndex?: number | null;
  /**
   * Zero-based index of the initial active step when uncontrolled. Use `null` to start closed.
   * @default null
   */
  defaultActiveStepIndex?: number | null;
  /**
   * Called with the requested zero-based step index when the active step changes,
   * or when the tour opens or closes.
   * Requests `0` when Coach.Beacon opens the tour and `null` when it closes.
   */
  onActiveStepIndexChange?: (stepIndex: number | null) => void;
  /**
   * Called when the final primary button or Coach.NextTrigger on the last step is activated.
   * Not called when dismissed with Escape, Coach.CloseTrigger or by changing activeStepIndex externally.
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
  CoachBeaconPlacement,
  CoachProps,
  CoachStepAnchor,
  CoachStepContent,
  CoachStepContentContext,
  CoachStepItem,
};
