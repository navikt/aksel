import { describe, expect, test } from "vitest";
import {
  getAnchorFallbackPlacements,
  getBeaconRect,
  resolveAnchorPlacements,
} from "./positioning";

describe("getBeaconRect", () => {
  const anchor = {
    x: 100,
    y: 200,
    left: 100,
    top: 200,
    width: 80,
    height: 40,
    right: 180,
    bottom: 240,
  };

  test.each([
    { side: "top", x: 124, y: 158 },
    { side: "bottom", x: 124, y: 250 },
    { side: "left", x: 58, y: 204 },
    { side: "right", x: 190, y: 204 },
  ] as const)("places the beacon outside the $side edge", ({ side, x, y }) => {
    expect(getBeaconRect(anchor, side, 10, 32)).toEqual({
      x,
      y,
      left: x,
      top: y,
      width: 32,
      height: 32,
      right: x + 32,
      bottom: y + 32,
    });
  });
});

describe("resolveAnchorPlacements", () => {
  test.each([
    [{}, "right", "right"],
    [{ placement: "bottom-start" }, "bottom", "bottom-start"],
    [{ beaconPlacement: "left" }, "left", "left"],
    [{ placement: "right", beaconPlacement: "bottom" }, "bottom", "right"],
  ] as const)("%o", (input, beaconPlacement, placement) => {
    expect(resolveAnchorPlacements(input)).toEqual({
      beaconPlacement,
      placement,
    });
  });
});

describe("getAnchorFallbackPlacements", () => {
  test("tries perpendicular sides, aligned away from the anchor, before covering it", () => {
    expect(getAnchorFallbackPlacements("top", "top")).toEqual([
      "right-end",
      "left-end",
      "bottom",
    ]);
    expect(getAnchorFallbackPlacements("left-start", "left")).toEqual([
      "top-end",
      "bottom-end",
      "right-start",
    ]);
  });

  test("falls back to the beacon side when the popup is placed on another side", () => {
    expect(getAnchorFallbackPlacements("right", "bottom")).toEqual([
      "bottom",
      "left-start",
      "top",
    ]);
  });
});
