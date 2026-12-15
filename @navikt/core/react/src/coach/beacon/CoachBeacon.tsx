import {
  autoUpdate,
  offset as flOffset,
  hide,
  useFloating,
} from "@floating-ui/react-dom";
import React, { forwardRef, useEffect } from "react";
import { useModalContext } from "../../modal/root/ModalRoot.context";
import { cl, composeEventHandlers } from "../../utils/helpers";
import { useMergeRefs, useValueAsRef } from "../../utils/hooks";
import { useI18n } from "../../utils/i18n/i18n.hooks";
import { ComponentTranslation } from "../../utils/i18n/i18n.types";
import type { CoachBeaconPlacement } from "../Coach.types";
import { useCoachContext } from "../root/CoachRoot.context";

interface CoachBeaconProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /**
   * Translations for the Coach component.
   */
  translations?: ComponentTranslation<"Coach">;
  /**
   * Element the beacon is positioned on, e.g. from `ref={setAnchorEl}` with `useState`.
   * Render the beacon directly after the anchor element, so it follows the anchor in tab order.
   * The beacon is hidden while `null`.
   */
  anchorEl: HTMLElement | null;
  /**
   * Distance in pixels to move the beacon outwards from the anchor's edge.
   * @default 0
   */
  offset?: number;
  /**
   * Placement of the beacon relative to the anchor element.
   * @default "right"
   */
  placement?: CoachBeaconPlacement;
}

/**
 * Pulsing button that opens the Coach tour.
 * Hidden while the tour is open.
 *
 * @see 🏷️ {@link CoachBeaconProps}
 * @example
 * ```jsx
 * const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
 *
 * <Coach steps={steps}>
 *   <Button ref={setButtonEl}>Target</Button>
 *   <Coach.Beacon anchorEl={buttonEl} />
 * </Coach>
 * ```
 */
const CoachBeacon = forwardRef<HTMLButtonElement, CoachBeaconProps>(
  (
    {
      className,
      onClick,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      translations,
      style,
      hidden,
      anchorEl: anchorElement,
      offset = 0,
      placement = "right",
      disabled,
      ...restProps
    },
    forwardedRef,
  ) => {
    const coach = useCoachContext(false);
    const modalContext = useModalContext(false);
    const translate = useI18n("Coach", translations, coach?.coachTranslations);
    // Lets return focus read the latest anchor when the tour closes.
    const anchorElRef = useValueAsRef(anchorElement);

    const isHidden =
      Boolean(hidden) ||
      !!coach?.showTour ||
      !anchorElement ||
      Boolean(disabled);
    // Stay "open" while hidden by the tour, so the last position is kept and the beacon is focusable as soon as the tour closes.
    const shouldPosition = anchorElement !== null && !hidden;

    const { refs, floatingStyles, isPositioned, middlewareData, update } =
      useFloating({
        open: shouldPosition,
        strategy: "fixed",
        placement,
        // Pause auto-updates while hidden, since a display: none beacon would be measured as 0×0.
        elements: { reference: isHidden ? null : anchorElement },
        whileElementsMounted: autoUpdate,
        middleware: [
          flOffset(offset),
          // Only hide when the anchor is clipped by a scroll container, not when it is scrolled out of the viewport,
          // so the beacon stays focusable and available to screen readers.
          hide({ strategy: "referenceHidden", rootBoundary: "document" }),
        ],
      });

    // Re-measure after a parent Modal's opening animation ends (its transform temporarily traps position: fixed).
    useEffect(() => {
      const modal = modalContext?.modalRef.current;
      if (!modal || isHidden) {
        return;
      }

      const handleAnimationEnd = (event: AnimationEvent) => {
        if (event.target === modal) {
          update();
        }
      };

      modal.addEventListener("animationend", handleAnimationEnd);
      return () => {
        modal.removeEventListener("animationend", handleAnimationEnd);
      };
    }, [modalContext?.modalRef, isHidden, update]);

    const mergedRef = useMergeRefs(forwardedRef, refs.setFloating);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      coach?.openTour?.({ element: event.currentTarget, anchorElRef });
    };

    return (
      <button
        type="button"
        disabled={disabled}
        {...restProps}
        ref={mergedRef}
        hidden={isHidden}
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

// oxlint-disable-next-line typescript/no-namespace -- namespace merges types with component export
export namespace CoachBeacon {
  export type Props = CoachBeaconProps;
}

export { CoachBeacon };
export type { CoachBeaconProps };
