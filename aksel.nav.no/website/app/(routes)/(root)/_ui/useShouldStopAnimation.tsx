import { useContext, useState } from "react";
import { useClientLayoutEffect } from "@navikt/ds-react";
import { PauseAnimationContext } from "./AnimationStopContext";

function useShouldStopAnimation() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [localPause, setLocalPause] = useState(false);

  const context = useContext(PauseAnimationContext);
  const pauseAnimationState = context
    ? context.pauseAnimationState
    : localPause;
  const setPauseAnimationState = context
    ? context.setPauseAnimationState
    : setLocalPause;

  useClientLayoutEffect(() => {
    // using safari on iOS seems to break VO
    const disableAnimations =
      navigator.userAgent.indexOf("Safari") !== -1 &&
      navigator.userAgent.indexOf("Chrome") === -1;

    setReducedMotion(userPrefersReducedMotion() || disableAnimations);
    if (disableAnimations) {
      setPauseAnimationState(true);
      return;
    }
    try {
      const data = localStorage.getItem("pause-animations");
      setPauseAnimationState(JSON.parse(data ?? "false") === true);
    } catch {
      setPauseAnimationState(false);
    }
    // oxlint-disable-next-line react/exhaustive-deps -- Run once on mount to hydrate pause preference from browser state
  }, []);

  return {
    shouldStopAnimation: pauseAnimationState || reducedMotion,
    pause: pauseAnimationState,
    setPause: setPauseAnimationState,
    reducedMotion,
  };
}

function userPrefersReducedMotion() {
  return !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

export { useShouldStopAnimation };
