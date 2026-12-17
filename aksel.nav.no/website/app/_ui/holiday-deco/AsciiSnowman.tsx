"use client";

import { useEffect, useState } from "react";
import { useShouldStopAnimation } from "@/app/(routes)/(root)/_ui/useShouldStopAnimation";
import { cl } from "@/ui-utils/className";
import styles from "./Holiday.module.css";

const IDLE_EYES = ["' '", "- -", "^ ^", "o o"] as const;

type WavePose = "rest" | "wave";

type ColoredSegment = {
  text: string;
  color?: string;
};

const COLORS = {
  hat: "#94a3b8",
  ribbon: "#ef4444",
  scarfAlt: "#22c55e",
  snow: "#f0f9ff",
  carrot: "#fb923c",
  arm: "#c49a6c",
  button: "#38bdf8",
  eyes: "#f8fafc",
} as const;

function AsciiSnowman({ right = false }: { right?: boolean }) {
  const { shouldStopAnimation } = useShouldStopAnimation();
  const [eyes, setEyes] = useState<string>("' '");
  const [pose, setPose] = useState<WavePose>("rest");

  useEffect(() => {
    if (shouldStopAnimation) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout>;
    let revertId: ReturnType<typeof setTimeout> | undefined;

    const scheduleIdle = () => {
      const delay = 2800 + Math.random() * 4000;
      timeoutId = setTimeout(() => {
        const nextEyes =
          IDLE_EYES[Math.floor(Math.random() * IDLE_EYES.length)];
        setEyes(nextEyes);

        if (nextEyes === "- -") {
          revertId = setTimeout(() => setEyes("' '"), 160);
        } else if (Math.random() > 0.55) {
          setPose("wave");
          revertId = setTimeout(() => setPose("rest"), 900);
        }

        scheduleIdle();
      }, delay);
    };

    scheduleIdle();

    return () => {
      clearTimeout(timeoutId);
      if (revertId) {
        clearTimeout(revertId);
      }
    };
  }, [shouldStopAnimation]);

  const lines = buildSnowmanLines(eyes, pose);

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
        {lines.map((segments, lineIdx) => (
          // oxlint-disable-next-line react/no-array-index-key -- Fixed static line count in ASCII art
          <span key={lineIdx}>
            {segments.map((seg, segIdx) => (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- Fixed segment order per ASCII line
                key={segIdx}
                style={seg.color ? { color: seg.color } : undefined}
              >
                {seg.text}
              </span>
            ))}
            {"\n"}
          </span>
        ))}
      </pre>
    </div>
  );
}

function buildSnowmanLines(eyes: string, pose: WavePose): ColoredSegment[][] {
  const hatBrim: ColoredSegment[] = [
    { text: "    " },
    { text: "_|", color: COLORS.hat },
    { text: "===", color: COLORS.ribbon },
    { text: "|_", color: COLORS.hat },
    { text: "    " },
  ];

  const headLine: ColoredSegment[] =
    pose === "wave"
      ? [
          { text: "    " },
          { text: "( ", color: COLORS.snow },
          { text: eyes, color: COLORS.eyes },
          { text: " )", color: COLORS.snow },
          { text: "  / ", color: COLORS.arm },
        ]
      : [
          { text: "    " },
          { text: "( ", color: COLORS.snow },
          { text: eyes, color: COLORS.eyes },
          { text: " )", color: COLORS.snow },
          { text: "    " },
        ];

  const noseLine: ColoredSegment[] =
    pose === "wave"
      ? [
          { text: "     " },
          { text: "( ", color: COLORS.snow },
          { text: ">", color: COLORS.carrot },
          { text: " )", color: COLORS.snow },
          { text: "  /  ", color: COLORS.arm },
        ]
      : [
          { text: "     " },
          { text: "( ", color: COLORS.snow },
          { text: ">", color: COLORS.carrot },
          { text: " )", color: COLORS.snow },
          { text: "     " },
        ];

  const scarfLine: ColoredSegment[] = [
    { text: "    " },
    { text: "(", color: COLORS.ribbon },
    { text: "=", color: COLORS.scarfAlt },
    { text: "=", color: COLORS.ribbon },
    { text: "=", color: COLORS.scarfAlt },
    { text: "=", color: COLORS.ribbon },
    { text: "=", color: COLORS.scarfAlt },
    { text: ")", color: COLORS.ribbon },
    pose === "wave" ? { text: "/   ", color: COLORS.arm } : { text: "    " },
  ];

  const torsoLine: ColoredSegment[] =
    pose === "wave"
      ? [
          { text: "  --", color: COLORS.arm },
          { text: "(  ", color: COLORS.snow },
          { text: "*", color: COLORS.button },
          { text: "  )", color: COLORS.snow },
          { text: "    " },
        ]
      : [
          { text: "  --", color: COLORS.arm },
          { text: "(  ", color: COLORS.snow },
          { text: "*", color: COLORS.button },
          { text: "  )", color: COLORS.snow },
          { text: "--  ", color: COLORS.arm },
        ];

  return [
    [{ text: "     .---.     ", color: COLORS.hat }],
    hatBrim,
    headLine,
    noseLine,
    scarfLine,
    torsoLine,
    [
      { text: "    " },
      { text: "(  ", color: COLORS.snow },
      { text: "*", color: COLORS.button },
      { text: "  )", color: COLORS.snow },
      { text: "    " },
    ],
    [
      { text: "   " },
      { text: "(   ", color: COLORS.snow },
      { text: "*", color: COLORS.button },
      { text: "   )", color: COLORS.snow },
      { text: "   " },
    ],
    [{ text: "   '-------'   ", color: COLORS.snow }],
  ];
}

export { AsciiSnowman };
