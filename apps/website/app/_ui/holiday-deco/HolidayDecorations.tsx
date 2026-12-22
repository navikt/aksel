"use client";

import { AsciiReindeer } from "@/app/_ui/holiday-deco/AsciiReindeer";
import { AsciiSnowman } from "@/app/_ui/holiday-deco/AsciiSnowman";
import { AsciiTree } from "@/app/_ui/holiday-deco/AsciiTree";
import { Snow } from "@/app/_ui/holiday-deco/Snow";
import { useIsHolidaySeason } from "@/app/_ui/holiday-deco/useIsHolidaySeason";

type HolidayDecorationsProps = {
  type:
    | { name: "snow" }
    | { name: "tree"; right?: boolean }
    | { name: "snowman"; right?: boolean }
    | { name: "reindeer"; right?: boolean };
};

function HolidayDecorations({ type }: HolidayDecorationsProps) {
  const isHolidaySeason = useIsHolidaySeason();

  if (!isHolidaySeason) {
    return null;
  }

  switch (type.name) {
    case "snow":
      return <Snow />;
    case "tree":
      return <AsciiTree right={type.right} />;
    case "snowman":
      return <AsciiSnowman right={type.right} />;
    case "reindeer":
      return <AsciiReindeer right={type.right} />;
  }
}

export { HolidayDecorations };
