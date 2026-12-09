import React, { useRef } from "react";
import { useClientLayoutEffect } from "../../utils-external";

/**
 * Starts every infinite pulse animation at the document timeline origin, so all beacon pulses share one phase.
 * Without this, opening the tour, changing steps or showing the beacon again restarts the pulse from scratch.
 */
function syncPulseAnimation(element: HTMLElement | null) {
  if (typeof element?.getAnimations !== "function") {
    return;
  }

  for (const animation of element.getAnimations()) {
    // Reduced motion shortens the animation to a single 1ms run; leave it alone.
    if (animation.effect?.getTiming().iterations === Infinity) {
      animation.startTime = 0;
    }
  }
}

interface CoachBeaconPulseProps {
  /**
   * Re-syncs when the value changes, e.g. when a hidden beacon is shown again and its CSS animation restarts.
   */
  syncKey?: unknown;
}

const CoachBeaconPulse = ({ syncKey }: CoachBeaconPulseProps) => {
  const pulseRef = useRef<HTMLSpanElement>(null);

  // Sync before paint so the pulse never flashes at the start of its cycle.
  useClientLayoutEffect(() => {
    syncPulseAnimation(pulseRef.current);
  }, [syncKey]);

  return (
    <>
      <span
        ref={pulseRef}
        className="aksel-coach__beacon-pulse"
        // Fallback for animations that start later, e.g. after the beacon's display changes without a re-render.
        onAnimationStart={(event) => syncPulseAnimation(event.currentTarget)}
      />
      <span className="aksel-coach__beacon" />
    </>
  );
};

export { CoachBeaconPulse };
