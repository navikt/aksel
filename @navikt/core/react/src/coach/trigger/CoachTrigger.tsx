import React, { forwardRef } from "react";
import { Slot } from "../../utils/components/slot/Slot";
import { composeEventHandlers } from "../../utils/helpers";
import { useCoachContext } from "../root/CoachRoot.context";

interface CoachTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactElement;
  /**
   * Disables the trigger and prevents opening or closing the tour.
   */
  disabled?: boolean;
}

/**
 * @see 🏷️ {@link CoachTriggerProps}
 * @example
 * ```jsx
 *    <Coach.Trigger>
 *      <Button>Show tour</Button>
 *    </Coach.Trigger>
 * ```
 */
const CoachTrigger = forwardRef<HTMLButtonElement, CoachTriggerProps>(
  ({ children, onClick, ...restProps }, forwardedRef) => {
    const { showTour, onClose, openTour } = useCoachContext();

    const handleClick = (
      event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    ) => {
      if (restProps.disabled) return;

      if (showTour) {
        onClose?.(event);
      } else {
        openTour?.();
      }
    };

    return (
      <Slot
        type="button"
        {...restProps}
        ref={forwardedRef}
        aria-haspopup={restProps.disabled ? undefined : "dialog"}
        onClick={composeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Slot>
    );
  },
);

export { CoachTrigger };
export type { CoachTriggerProps };
