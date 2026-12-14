import React, { forwardRef } from "react";
import { Slot } from "../../utils/components/slot/Slot";
import { composeEventHandlers } from "../../utils/helpers";
import { useCoachContext } from "../root/CoachRoot.context";

interface CoachCloseTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactElement;
}

/**
 * Dismisses the tour without calling onFinish, including on the last step.
 *
 * @see 🏷️ {@link CoachCloseTriggerProps}
 * @example
 * ```jsx
 *    <Coach.CloseTrigger>
 *      <Button>Close coach</Button>
 *    </Coach.CloseTrigger>
 * ```
 */
const CoachCloseTrigger = forwardRef<HTMLButtonElement, CoachCloseTriggerProps>(
  ({ children, onClick, ...restProps }, forwardedRef) => {
    const { showTour, onClose } = useCoachContext();

    const handleClick = (
      event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    ) => {
      if (showTour) {
        onClose?.(event);
      }
    };

    return (
      <Slot
        type="button"
        {...restProps}
        ref={forwardedRef}
        data-coach-close-trigger
        onClick={composeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Slot>
    );
  },
);

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace CoachCloseTrigger {
  export type Props = CoachCloseTriggerProps;
}

export { CoachCloseTrigger };
export type { CoachCloseTriggerProps };
