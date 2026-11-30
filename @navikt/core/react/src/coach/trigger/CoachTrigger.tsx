import React, { forwardRef } from "react";
import { Slot } from "../../utils/components/slot/Slot";
import { composeEventHandlers } from "../../utils/helpers";
import { useCoachContext } from "../root/Coach.context";

interface CoachTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactElement;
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
  (
    { children, onClick, "aria-label": ariaLabel, ...restProps },
    forwardedRef,
  ) => {
    const { showTour, onClose, openTour, disableTour } = useCoachContext();

    const handleClick = (
      event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    ) => {
      if (disableTour) {
        return;
      }
      if (showTour) {
        onClose?.(event);
      } else {
        openTour?.();
      }
    };

    return (
      <Slot
        {...restProps}
        ref={forwardedRef}
        aria-haspopup={!restProps.disabled ? "dialog" : undefined}
        aria-label={ariaLabel}
        onClick={composeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Slot>
    );
  },
);

export { CoachTrigger };
export type { CoachTriggerProps };
