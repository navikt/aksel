"use client";

import { useEffect, useState } from "react";
import tiny_color from "tinycolor2";
import { useShouldStopAnimation } from "@/app/(routes)/(root)/_ui/useShouldStopAnimation";
import { cl } from "@/ui-utils/className";
import styles from "./Holiday.module.css";

/* https://github.com/importre/xmas-tree/blob/b3ccb8de7f4f9cd271f3e41ad9a1780bfbcb8ced/index.js */

const DEFAULT_SIZE = 15;
const TREE_SIZE = 21;
const DECO_CANDIDATES = "      *.-'o+@";
const COLOR_CANDIDATES = [
  "blue",
  "cyan",
  "green",
  "red",
  "white",
  "yellow",
] as const;

const EYE_EXPRESSIONS = [
  "' '", // normal
  "- -", // blink/closed
  "^ ^", // happy
  "o o", // surprised
  "> <", // squint
] as const;

type ColorName = (typeof COLOR_CANDIDATES)[number];

function AsciiTree({ right = false }: { right?: boolean }) {
  const { shouldStopAnimation } = useShouldStopAnimation();
  const [eyes, setEyes] = useState("' '");
  const [bodyLines, setBodyLines] = useState(() =>
    makeTreeBody({ color: true, size: TREE_SIZE }),
  );

  useEffect(() => {
    if (shouldStopAnimation) {
      return;
    }

    const interval = setInterval(() => {
      setBodyLines(makeTreeBody({ color: true, size: TREE_SIZE }));
    }, 1500);

    return () => clearInterval(interval);
  }, [shouldStopAnimation]);

  useEffect(() => {
    if (shouldStopAnimation) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout>;
    let revertId: ReturnType<typeof setTimeout> | undefined;

    const scheduleNextBlink = () => {
      const delay = 2500 + Math.random() * 4100; // 2-6 seconds
      timeoutId = setTimeout(() => {
        const newEyes = EYE_EXPRESSIONS[randomInt(EYE_EXPRESSIONS.length)];
        setEyes(newEyes);

        if (newEyes === "- -") {
          revertId = setTimeout(() => setEyes("' '"), 150);
        }

        scheduleNextBlink();
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      clearTimeout(timeoutId);
      if (revertId) {
        clearTimeout(revertId);
      }
    };
  }, [shouldStopAnimation]);

  const starLines = makeStarLines(TREE_SIZE, eyes);
  const potLines = makePot(TREE_SIZE, true);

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
        {starLines.map((line, idx) => (
          // oxlint-disable-next-line react/no-array-index-key -- Fixed 4-line ASCII star header
          <span key={idx}>
            {line}
            {"\n"}
          </span>
        ))}
        {bodyLines.map((line, idx) => (
          // oxlint-disable-next-line react/no-array-index-key -- Fixed static line count in ASCII art
          <span key={idx}>
            {line}
            {"\n"}
          </span>
        ))}
        {potLines.map((line, idx) => (
          // oxlint-disable-next-line react/no-array-index-key -- Fixed 2-line ASCII pot footer
          <span key={idx}>
            {line}
            {"\n"}
          </span>
        ))}
      </pre>
    </div>
  );
}

function makeStarLines(size: number, eyes: string) {
  const validSize = Math.max(size, DEFAULT_SIZE);
  const patterns = ["*", "_/ \\_", "\\     /", `/_${eyes}_\\`];

  return patterns.map((pattern, index) =>
    applyColor(centerText(pattern, validSize), "yellow", index),
  );
}

function makeTreeBody({
  color = false,
  size = DEFAULT_SIZE,
}: {
  color?: boolean;
  size?: number;
}) {
  const validSize = Math.max(size, DEFAULT_SIZE);

  return Array.from({ length: validSize - 4 }, (_, offset) =>
    makeBodyLine(offset + 4, validSize, color),
  ).filter((line) => line !== null);
}

function makePot(size: number, hasColor: boolean) {
  const scale = Math.floor(size / 25) + 1;
  const topLine = centerText(`*${repeat(size - 2, "-")}*`, size);

  return [
    hasColor ? applyColor(topLine, "green", "pot-top") : topLine,
    centerText(`\\${repeat(1 * scale, "_")}/`, size),
  ];
}

function makeBodyLine(index: number, size: number, hasColor: boolean) {
  const space = index - 2;
  if (space % 2 === 0) {
    return null;
  }

  const line = centerText(`/${repeat(space, " ")}\\`, size);
  const slashIndex = line.indexOf("/");

  return line.split("").map((char, i) => {
    if (char === "/" || char === "\\") {
      return hasColor ? applyColor(char, "green", i) : char;
    }
    if (char === " " && i > slashIndex) {
      return randomDeco(hasColor, i);
    }
    return char;
  });
}

function centerText(text: string, width: number) {
  const padding = " ".repeat(Math.max(0, (width - text.length) >> 1));
  return padding + text;
}

function randomDeco(hasColor: boolean, key: number) {
  const char = DECO_CANDIDATES[randomInt(DECO_CANDIDATES.length)];
  return hasColor ? applyColor(char, randomColor(), key) : char;
}

function repeat(count: number, char: string) {
  return char.repeat(Math.max(0, count));
}

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

function randomColor(): ColorName {
  return COLOR_CANDIDATES[randomInt(COLOR_CANDIDATES.length)];
}

function applyColor(text: string, color: ColorName, key: number | string) {
  const hex = tiny_color(color).toHexString();

  return (
    <span
      style={{ color: hex }}
      className={cl({ [styles.glow]: color === "yellow" })}
      key={key}
    >
      {text}
    </span>
  );
}

export { AsciiTree };
