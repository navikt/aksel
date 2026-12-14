import React, { forwardRef } from "react";
import { Slot } from "../../utils/components/slot/Slot";
import { composeEventHandlers } from "../../utils/helpers";
import { useCoachContext } from "../root/CoachRoot.context";

interface CoachNextTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactElement;
}

/**
 * Advances to the next step, or finishes the tour and calls onFinish on the last step.
 *
 * @see 🏷️ {@link CoachNextTriggerProps}
 * @example
 * ```jsx
 *    <Coach.NextTrigger>
 *      <Button>Next step</Button>
 *    </Coach.NextTrigger>
 * ```
 */
const CoachNextTrigger = forwardRef<HTMLButtonElement, CoachNextTriggerProps>(
  ({ children, onClick, ...restProps }, forwardedRef) => {
    const { goToNextStep } = useCoachContext();

    return (
      <Slot
        type="button"
        {...restProps}
        ref={forwardedRef}
        data-coach-next-trigger
        onClick={composeEventHandlers(onClick, goToNextStep)}
      >
        {children}
      </Slot>
    );
  },
);

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace CoachNextTrigger {
  export type Props = CoachNextTriggerProps;
}

export { CoachNextTrigger };
export type { CoachNextTriggerProps };
