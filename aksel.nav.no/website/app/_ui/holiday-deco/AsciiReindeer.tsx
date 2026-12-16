"use client";

import { useEffect, useState } from "react";
import { useShouldStopAnimation } from "@/app/(routes)/(root)/_ui/useShouldStopAnimation";
import { cl } from "@/ui-utils/className";
import styles from "./Holiday.module.css";

const IDLE_EYES = ["'  '", "-  -", "^  ^", "o  o"] as const;

const COLORS = {
  antler: "#d6b894",
  fur: "#b88456",
  eyes: "#f8fafc",
  nose: "#ff3b3b",
  collar: "#ef4444",
  bell: "#facc15",
  hoof: "#94a3b8",
} as const;

function AsciiReindeer({ right = false }: { right?: boolean }) {
  const { shouldStopAnimation } = useShouldStopAnimation();
  const [eyes, setEyes] = useState<string>("'  '");

  useEffect(() => {
    if (shouldStopAnimation) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout>;
    let revertId: ReturnType<typeof setTimeout> | undefined;

    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 4200;
      timeoutId = setTimeout(() => {
        const nextEyes =
          IDLE_EYES[Math.floor(Math.random() * IDLE_EYES.length)];
        setEyes(nextEyes);

        if (nextEyes === "-  -") {
          revertId = setTimeout(() => setEyes("'  '"), 150);
        }

        scheduleBlink();
      }, delay);
    };

    scheduleBlink();

    return () => {
      clearTimeout(timeoutId);
      if (revertId) {
        clearTimeout(revertId);
      }
    };
  }, [shouldStopAnimation]);

  return (
    <div
      aria-hidden
      className={cl(styles.deco, {
        [styles.right]: right,
        "animation-stop": shouldStopAnimation,
      })}
      suppressHydrationWarning
    >
      <pre className={styles.decoPre}>
        <span style={{ color: COLORS.antler }}>{"  \\|/      \\|/  \n"}</span>
        <span style={{ color: COLORS.antler }}>{"   \\ \\    / /   \n"}</span>
        <span>
          <span style={{ color: COLORS.antler }}>{"    \\ \\"}</span>
          <span style={{ color: COLORS.fur }}>__</span>
          <span style={{ color: COLORS.antler }}>{"/ /    \n"}</span>
        </span>
        <span>
          <span style={{ color: COLORS.fur }}>{"    / "}</span>
          <span style={{ color: COLORS.eyes }}>{eyes}</span>
          <span style={{ color: COLORS.fur }}>{" \\    \n"}</span>
        </span>
        <span>
          <span style={{ color: COLORS.fur }}>{"   (   "}</span>
          <span style={{ color: COLORS.nose }} className={styles.rudolphGlow}>
            ()
          </span>
          <span style={{ color: COLORS.fur }}>{"   )   \n"}</span>
        </span>
        <span style={{ color: COLORS.fur }}>{"    \\  --  /    \n"}</span>
        <span>
          <span style={{ color: COLORS.collar }}>{"     |="}</span>
          <span style={{ color: COLORS.bell }}>**</span>
          <span style={{ color: COLORS.collar }}>{"=|     \n"}</span>
        </span>
        <span style={{ color: COLORS.fur }}>{"    /      \\    \n"}</span>
        <span>
          <span style={{ color: COLORS.fur }}>{"   ("}</span>
          <span style={{ color: COLORS.hoof }}>_/</span>
          <span style={{ color: COLORS.fur }}>{"    "}</span>
          <span style={{ color: COLORS.hoof }}>{"\\_"}</span>
          <span style={{ color: COLORS.fur }}>{")   \n"}</span>
        </span>
      </pre>
    </div>
  );
}

export { AsciiReindeer };
