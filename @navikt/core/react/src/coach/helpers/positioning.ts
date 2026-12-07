import type {
  ClientRectObject,
  Middleware,
  Placement,
} from "@floating-ui/react-dom";
import {
  type Side,
  getSideAndAlignFromPlacement,
} from "../../utils/components/floating/Floating.utils";
import type { CoachBeaconPlacement } from "../Coach.types";

/**
 * Fallback size of the beacon container, matching `Coach.Beacon` (2 × --ax-space-16).
 */
const BEACON_SIZE = 32;
/**
 * Side length of the (rotated) arrow square. Matches `--ax-space-12` in coach.css.
 */
const ARROW_SIZE = 12;
/**
 * How far the rotated arrow tip reaches out from the popup edge (half the square's diagonal).
 */
const ARROW_HEIGHT = Math.round(ARROW_SIZE / Math.SQRT2);
/**
 * Keeps the arrow clear of the popup's rounded corners (--ax-radius-12).
 */
const ARROW_PADDING = 12;

const OPPOSITE_SIDE: Record<Side, Side> = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
};

const PERPENDICULAR_SIDES: Record<Side, [Side, Side]> = {
  top: ["right", "left"],
  bottom: ["right", "left"],
  left: ["top", "bottom"],
  right: ["top", "bottom"],
};

// Alignment that makes a popup on a perpendicular side extend away from the anchor.
const ALIGN_AWAY_FROM_ANCHOR: Record<Side, "start" | "end"> = {
  top: "end",
  bottom: "start",
  left: "end",
  right: "start",
};

/**
 * Returns the viewport rect of a beacon placed just outside the given side of the anchor.
 */
function getBeaconRect(
  anchorRect: ClientRectObject,
  side: CoachBeaconPlacement,
  offset: number,
  size: number,
): ClientRectObject {
  const centerX = anchorRect.left + anchorRect.width / 2 - size / 2;
  const centerY = anchorRect.top + anchorRect.height / 2 - size / 2;

  const { x, y } = {
    top: { x: centerX, y: anchorRect.top - offset - size },
    bottom: { x: centerX, y: anchorRect.bottom + offset },
    left: { x: anchorRect.left - offset - size, y: centerY },
    right: { x: anchorRect.right + offset, y: centerY },
  }[side];

  return {
    x,
    y,
    width: size,
    height: size,
    top: y,
    left: x,
    right: x + size,
    bottom: y + size,
  };
}

/**
 * Resolves where the beacon sits on the anchor and where the popup sits on the beacon.
 * Each falls back to the other, so `placement` alone keeps working as before.
 */
function resolveAnchorPlacements({
  placement,
  beaconPlacement,
}: {
  placement?: Placement;
  beaconPlacement?: CoachBeaconPlacement;
}) {
  const beaconSide =
    beaconPlacement ??
    (placement ? getSideAndAlignFromPlacement(placement)[0] : "right");

  return {
    beaconPlacement: beaconSide,
    placement: placement ?? beaconSide,
  };
}

/**
 * Popup placements to try when the preferred one does not fit.
 * The beacon stays put, so prefer sides that do not cover the anchor.
 */
function getAnchorFallbackPlacements(
  placement: Placement,
  beaconSide: CoachBeaconPlacement,
): Placement[] {
  const [side, align] = getSideAndAlignFromPlacement(placement);
  const alignSuffix = align === "center" ? "" : `-${align}`;
  const awayAlign = ALIGN_AWAY_FROM_ANCHOR[beaconSide];

  const candidates = [
    `${beaconSide}${alignSuffix}`,
    ...PERPENDICULAR_SIDES[beaconSide].map((s) => `${s}-${awayAlign}`),
    `${OPPOSITE_SIDE[beaconSide]}${alignSuffix}`,
  ] as Placement[];

  return candidates.filter(
    (candidate) => getSideAndAlignFromPlacement(candidate)[0] !== side,
  );
}

/**
 * Exposes the beacon (reference) position relative to the floating element.
 * Must be the last middleware, so `x` and `y` are final.
 */
function beaconPosition(): Middleware {
  return {
    name: "beaconPosition",
    fn({ x, y, rects }) {
      return {
        data: { x: rects.reference.x - x, y: rects.reference.y - y },
      };
    },
  };
}

export {
  ARROW_HEIGHT,
  ARROW_PADDING,
  ARROW_SIZE,
  BEACON_SIZE,
  beaconPosition,
  getAnchorFallbackPlacements,
  getBeaconRect,
  resolveAnchorPlacements,
};
