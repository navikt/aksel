import React, { forwardRef } from "react";
import { cl } from "../../utils/helpers";

type CoachDescriptionProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * @see 🏷️ {@link CoachDescriptionProps}
 * @example
 * ```jsx
 * <Coach.Description>Coach description</Coach.Description>
 * ```
 */
const CoachDescription = forwardRef<HTMLDivElement, CoachDescriptionProps>(
  ({ className, children, ...restProps }, forwardedRef) => {
    return (
      <div
        {...restProps}
        ref={forwardedRef}
        className={cl("aksel-coach__description", className)}
      >
        {children}
      </div>
    );
  },
);

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace CoachDescription {
  export type Props = CoachDescriptionProps;
}

export { CoachDescription };
export type { CoachDescriptionProps };
