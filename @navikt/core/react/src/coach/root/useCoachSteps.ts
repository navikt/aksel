import { useMemo } from "react";
import type { CoachProps, CoachStepItem } from "../Coach.types";

/**
 * Normalizes multi-step (`steps`) or single-step (`type`) Coach props into a step array.
 */
function useCoachSteps(props: CoachProps): readonly CoachStepItem[] {
  const {
    steps: tourSteps,
    id: singleId,
    type: singleType,
    title: singleTitle,
    description: singleDescription,
    image: singleImage,
    size: singleSize,
    width: singleWidth,
    "aria-labelledby": singleAriaLabelledBy,
  } = props;

  const singleAnchorRef = props.type === "anchor" ? props.anchorRef : undefined;
  const singlePlacement = props.type === "anchor" ? props.placement : undefined;
  const singleOffset = props.type === "anchor" ? props.offset : undefined;
  const singleBeaconPlacement =
    props.type === "anchor" ? props.beaconPlacement : undefined;
  const singleBeaconOffset =
    props.type === "anchor" ? props.beaconOffset : undefined;

  return useMemo(
    () =>
      tourSteps ?? [
        {
          id: singleId ?? "step-1",
          type: singleType,
          title: singleTitle,
          description: singleDescription,
          image: singleImage,
          size: singleSize,
          width: singleWidth,
          "aria-labelledby": singleAriaLabelledBy,
          ...(singleType === "anchor"
            ? {
                anchorRef: singleAnchorRef,
                placement: singlePlacement,
                offset: singleOffset,
                beaconPlacement: singleBeaconPlacement,
                beaconOffset: singleBeaconOffset,
              }
            : {}),
        } as CoachStepItem,
      ],
    [
      tourSteps,
      singleId,
      singleType,
      singleTitle,
      singleDescription,
      singleImage,
      singleSize,
      singleWidth,
      singleAriaLabelledBy,
      singleAnchorRef,
      singlePlacement,
      singleOffset,
      singleBeaconPlacement,
      singleBeaconOffset,
    ],
  );
}

export { useCoachSteps };
