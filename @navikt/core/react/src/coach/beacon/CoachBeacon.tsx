import React, { forwardRef, useEffect } from "react";
import type { AkselColor } from "../../types";
import { omit } from "../../utils-external";
import { cl, composeEventHandlers } from "../../utils/helpers";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { SpacingScale } from "../../utils/hooks/base-primitive/helpers/types";
import { useI18n } from "../../utils/i18n/i18n.hooks";
import { ComponentTranslation } from "../../utils/i18n/i18n.types";
import { useCoachContext } from "../root/CoachRoot.context";

type CoachBeaconProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  ({
    /**
     * Beacon color.
     * @default "danger"
     * @see 🏷️ {@link AkselColor}
     * @see [📝 Documentation](https://aksel.nav.no/grunnleggende/styling/farger-tokens)
     */
    "data-color"?: AkselColor;
    /**
     * Translations for the Coach component.
     */
    translations?: ComponentTranslation<"Coach">;
    /**
     * Whether the coach beacon is disabled. Hides the beacon when set to true.
     */
    disabled?: boolean;
  } & (
    | {
        /**
         * Element the coach beacon is anchored to.
         * Leave empty to render the beacon standalone.
         */
        children: React.ReactElement;
        /**
         * Offset for the coach beacon relative to its anchor.
         * @default "space-16"
         */
        offset?: SpacingScale | `${SpacingScale} ${SpacingScale}`;
      }
    | { children?: never; offset?: never }
  ));

/**
 * @see 🏷️ {@link CoachBeaconProps}
 * @example
 * ```jsx
 * <Coach type="dialog" title="Help">
 *   <Coach.Beacon>
 *     <Button>Target</Button>
 *   </Coach.Beacon>
 * </Coach>
 * ```
 */
const CoachBeacon = forwardRef<HTMLButtonElement, CoachBeaconProps>(
  (
    {
      children,
      className,
      onClick,
      "data-color": color = "danger",
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-hidden": ariaHidden,
      translations,
      style,
      disabled,
      ...restProps
    },
    forwardedRef,
  ) => {
    const coach = useCoachContext(false);
    const translate = useI18n("Coach", translations, coach?.coachTranslations);

    const isOutsideCoach = coach === undefined;
    const hasOnClick = onClick !== undefined;

    useEffect(() => {
      if (isOutsideCoach && !hasOnClick) {
        consoleWarning(
          "Coach.Beacon used outside of Coach and without onClick handler.",
        );
      }
    }, [isOutsideCoach, hasOnClick]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      coach?.openTour?.();
    };

    const offset =
      "offset" in restProps ? (restProps.offset ?? "space-16") : "space-16";
    const offsetValues = offset.split(" ");
    const offsetX = offsetValues[0] ?? "space-16";
    const offsetY = offsetValues[1] ?? offsetX;

    const containerStyle = children
      ? {
          transform: `translate(var(--ax-${offsetX}), calc(-1 * var(--ax-${offsetY})))`,
          ...style,
        }
      : style;

    const Beacon = (
      <button
        type="button"
        {...omit(restProps, ["offset"])}
        ref={forwardedRef}
        data-color={color}
        aria-hidden={ariaHidden}
        // Only fall back to the default label when no other labelling is provided.
        aria-label={
          ariaLabelledBy ? ariaLabel : (ariaLabel ?? translate("openCoach"))
        }
        aria-labelledby={ariaLabelledBy}
        aria-haspopup="dialog"
        className={cl("aksel-coach__beacon-container", className)}
        disabled={disabled}
        style={containerStyle}
        onClick={composeEventHandlers(onClick, handleClick)}
      >
        <span className="aksel-coach__beacon-pulse" />
        <span className="aksel-coach__beacon" />
      </button>
    );

    // If beacon is disabled, only render the children without the beacon
    if (disabled) {
      return children ?? null;
    }

    // If there are no children, only render the beacon itself
    if (!children) {
      return Beacon;
    }

    return (
      <div className="aksel-coach__beacon-anchor">
        {children}
        {Beacon}
      </div>
    );
  },
);

export { CoachBeacon };
export type { CoachBeaconProps };
