import React, { forwardRef } from "react";
import { Heading } from "../../typography";
import { useClientLayoutEffect, useId } from "../../utils-external";
import { cl } from "../../utils/helpers";
import { useCoachContext } from "../root/CoachRoot.context";

type CoachTitleProps = React.HTMLAttributes<HTMLHeadingElement> & {
  /**
   * If true, the title will be visually hidden but still accessible to screen readers.
   */
  visuallyHidden?: boolean;
};

/**
 * @see 🏷️ {@link CoachTitleProps}
 * @example
 * ```jsx
 * <Coach.Title>Coach title</Coach.Title>
 * ```
 */
const CoachTitle = forwardRef<HTMLHeadingElement, CoachTitleProps>(
  ({ className, id, children, visuallyHidden, ...restProps }, forwardedRef) => {
    const { currentStepSize, setTitleId } = useCoachContext();
    const titleId = useId(id);

    useClientLayoutEffect(() => {
      setTitleId(titleId);
      return () => {
        // Only clear the id if no other title has registered since.
        setTitleId((prev) => (prev === titleId ? undefined : prev));
      };
    }, [titleId, setTitleId]);

    return (
      <Heading
        {...restProps}
        id={titleId}
        ref={forwardedRef}
        className={cl("aksel-coach__title", className)}
        size={currentStepSize === "medium" ? "small" : "xsmall"}
        level="1"
        visuallyHidden={visuallyHidden}
      >
        {children}
      </Heading>
    );
  },
);

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace CoachTitle {
  export type Props = CoachTitleProps;
}

export { CoachTitle };
export type { CoachTitleProps };
