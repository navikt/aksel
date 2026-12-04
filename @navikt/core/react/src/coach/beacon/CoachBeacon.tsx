import {
  autoUpdate,
  hide,
  offset as offsetMiddleware,
  useFloating,
} from "@floating-ui/react-dom";
import React, { forwardRef, useState } from "react";
import type { AkselColor } from "../../types";
import { useClientLayoutEffect } from "../../utils-external";
import { cl, composeEventHandlers } from "../../utils/helpers";
import { useMergeRefs } from "../../utils/hooks";
import { useI18n } from "../../utils/i18n/i18n.hooks";
import { ComponentTranslation } from "../../utils/i18n/i18n.types";
import { useCoachContext } from "../root/CoachRoot.context";

interface CoachBeaconProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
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
   * Element the beacon is positioned on.
   * Render the beacon directly after the anchor element, so it follows the anchor in tab order.
   */
  anchorRef: React.RefObject<HTMLElement | null>;
  /**
   * Distance in pixels to move the beacon outwards from the anchor's edge.
   * @default 0
   */
  offset?: number;
}

/**
 * Pulsing button that opens the Coach tour.
 * Hidden while the tour is open.
 *
 * @see 🏷️ {@link CoachBeaconProps}
 * @example
 * ```jsx
 * <Coach steps={steps}>
 *   <Button ref={buttonRef}>Target</Button>
 *   <Coach.Beacon anchorRef={buttonRef} />
 * </Coach>
 * ```
 */
const CoachBeacon = forwardRef<HTMLButtonElement, CoachBeaconProps>(
  (
    {
      className,
      onClick,
      "data-color": color = "danger",
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      translations,
      style,
      hidden,
      anchorRef,
      offset = 0,
      ...restProps
    },
    forwardedRef,
  ) => {
    const coach = useCoachContext(false);
    const translate = useI18n("Coach", translations, coach?.coachTranslations);
    const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(
      null,
    );

    const isHidden = Boolean(hidden) || !!coach?.showTour || !anchorElement;
    // Stay "open" while hidden by the tour, so the last position is kept and the beacon is focusable as soon as the tour closes.
    const shouldPosition = anchorElement !== null && !hidden;

    // Re-read anchorRef on each commit so late-mounting or unmounted anchors are observed.
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- Ref mutations are only visible after commit; state bails out when unchanged.
    useClientLayoutEffect(() => {
      const candidate = anchorRef.current;
      setAnchorElement(candidate?.isConnected ? candidate : null);
    });

    const { refs, floatingStyles, isPositioned, middlewareData } = useFloating({
      open: shouldPosition,
      strategy: "fixed",
      placement: "top-end",
      // Pause auto-updates while hidden, since a display: none beacon would be measured as 0×0.
      elements: { reference: isHidden ? null : anchorElement },
      whileElementsMounted: autoUpdate,
      middleware: [
        // Center the beacon on the anchor's edge, and on the corner when aligned to start or end.
        offsetMiddleware(
          ({ rects }) => {
            return {
              mainAxis: offset - rects.floating.height / 2,
            };
          },
          [offset],
        ),
        // Only hide when the anchor is clipped by a scroll container, not when it is scrolled out of the viewport,
        // so the beacon stays focusable and available to screen readers.
        hide({ strategy: "referenceHidden", rootBoundary: "document" }),
      ],
    });

    const mergedRef = useMergeRefs(forwardedRef, refs.setFloating);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      coach?.openTour?.({ element: event.currentTarget, anchorRef });
    };

    return (
      <button
        type="button"
        {...restProps}
        ref={mergedRef}
        hidden={isHidden}
        data-color={color}
        // Only fall back to the default label when no other labelling is provided.
        aria-label={
          ariaLabelledBy ? ariaLabel : (ariaLabel ?? translate("openCoach"))
        }
        aria-labelledby={ariaLabelledBy}
        aria-haspopup="dialog"
        className={cl("aksel-coach__beacon-container", className)}
        style={{
          ...floatingStyles,
          visibility:
            !isPositioned || middlewareData.hide?.referenceHidden
              ? "hidden"
              : undefined,
          ...style,
        }}
        onClick={composeEventHandlers(onClick, handleClick)}
      >
        <span className="aksel-coach__beacon-pulse" />
        <span className="aksel-coach__beacon" />
      </button>
    );
  },
);

export { CoachBeacon };
export type { CoachBeaconProps };
