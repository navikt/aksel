import {
  type Placement,
  type VirtualElement,
  autoUpdate,
  arrow as flArrow,
  offset as flOffset,
  flip,
  limitShift,
  shift,
  size,
  useFloating,
} from "@floating-ui/react-dom";
import React, { forwardRef, useMemo, useRef, useState } from "react";
import { useModalContext } from "../../modal/root/ModalRoot.context";
import { getSideAndAlignFromPlacement } from "../../utils/components/floating/Floating.utils";
import { cl } from "../../utils/helpers";
import { useOpenChangeAnimationComplete } from "../../utils/hooks";
import type { CoachBeaconPlacement } from "../Coach.types";
import {
  ARROW_HEIGHT,
  ARROW_PADDING,
  ARROW_SIZE,
  BEACON_SIZE,
  beaconPosition,
  getAnchorFallbackPlacements,
  getBeaconRect,
} from "../helpers/positioning";

const COLLISION_PADDING = 12;
// Moves start/end-aligned popups just enough outwards for the arrow to reach the beacon center.
const ALIGNMENT_OFFSET = Math.min(
  0,
  BEACON_SIZE / 2 - ARROW_PADDING - ARROW_SIZE / 2,
);
// Stops shifting before the arrow would leave the beacon.
const SHIFT_LIMIT = BEACON_SIZE / 2 + ARROW_PADDING + ARROW_SIZE / 2;

interface CoachAnchorProps extends React.HTMLAttributes<HTMLDivElement> {
  anchor: Element;
  beaconPlacement: CoachBeaconPlacement;
  beaconOffset: number;
  placement: Placement;
  offset: number;
}

/**
 * Popup for anchor steps. Shows a decorative beacon next to the anchor and points the popup arrow at it.
 * The beacon is a virtual reference derived from the anchor, so beacon and popup are positioned in one pass and never drift apart.
 */
const CoachAnchor = forwardRef<HTMLDivElement, CoachAnchorProps>(
  (
    {
      anchor,
      beaconPlacement,
      beaconOffset,
      placement,
      offset,
      className,
      children,
      ...restProps
    },
    forwardedRef,
  ) => {
    const modalContext = useModalContext(false);
    const beaconRef = useRef<HTMLSpanElement>(null);
    const [arrowElement, setArrowElement] = useState<HTMLSpanElement | null>(
      null,
    );

    // contextElement lets autoUpdate, clipping and scroll listeners track the real anchor.
    const reference = useMemo<VirtualElement>(
      () => ({
        contextElement: anchor,
        getBoundingClientRect: () =>
          getBeaconRect(
            anchor.getBoundingClientRect(),
            beaconPlacement,
            beaconOffset,
            beaconRef.current?.offsetWidth || BEACON_SIZE,
          ),
      }),
      [anchor, beaconPlacement, beaconOffset],
    );

    const {
      refs,
      floatingStyles,
      placement: placedPlacement,
      isPositioned,
      middlewareData,
      update,
    } = useFloating({
      strategy: "fixed",
      placement,
      elements: { reference },
      whileElementsMounted: autoUpdate,
      middleware: [
        flOffset({
          mainAxis: offset + ARROW_HEIGHT,
          alignmentAxis: ALIGNMENT_OFFSET,
        }),
        shift({
          mainAxis: true,
          crossAxis: false,
          padding: COLLISION_PADDING,
          limiter: limitShift({ offset: SHIFT_LIMIT }),
        }),
        flip({
          padding: COLLISION_PADDING,
          fallbackPlacements: getAnchorFallbackPlacements(
            placement,
            beaconPlacement,
          ),
        }),
        size({
          padding: COLLISION_PADDING,
          apply: ({ elements, availableWidth, availableHeight }) => {
            const { style } = elements.floating;
            style.setProperty(
              "--__axc-floating-available-width",
              `${availableWidth}px`,
            );
            style.setProperty(
              "--__axc-floating-available-height",
              `${availableHeight}px`,
            );
          },
        }),
        arrowElement &&
          flArrow({ element: arrowElement, padding: ARROW_PADDING }),
        beaconPosition(),
      ],
    });

    useOpenChangeAnimationComplete({
      enabled: !!modalContext?.modalRef,
      open: true,
      ref: modalContext?.modalRef,
      onComplete: update,
    });

    const [placedSide, placedAlign] =
      getSideAndAlignFromPlacement(placedPlacement);
    const beacon = middlewareData.beaconPosition as
      { x: number; y: number } | undefined;

    return (
      <div
        ref={refs.setFloating}
        className="aksel-coach__anchor-wrapper"
        style={{
          ...floatingStyles,
          // Keep off-screen (but focusable) until measured.
          transform: isPositioned
            ? floatingStyles.transform
            : "translate(0, -200%)",
        }}
        // Floating UI reads `dir` for start/end alignment.
        dir="ltr"
      >
        <span
          ref={beaconRef}
          className="aksel-coach__anchor-beacon"
          style={{ left: beacon?.x, top: beacon?.y }}
          aria-hidden
        >
          <span className="aksel-coach__beacon-pulse" />
          <span className="aksel-coach__beacon" />
        </span>
        <div
          {...restProps}
          ref={forwardedRef}
          className={cl("aksel-coach__anchor", className)}
          data-side={placedSide}
          data-align={placedAlign}
        >
          {children}
        </div>
        <span
          ref={setArrowElement}
          className="aksel-coach__arrow"
          data-side={placedSide}
          style={{
            left: middlewareData.arrow?.x,
            top: middlewareData.arrow?.y,
          }}
          aria-hidden
        />
      </div>
    );
  },
);

export { CoachAnchor };
export type { CoachAnchorProps };
