"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

function useIsHolidaySeason() {
  const { resolvedTheme } = useTheme();
  const [isHolidaySeason, setIsHolidaySeason] = useState(false);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- Client-only date/theme check avoids hydration mismatch in cached Server Components
    setIsHolidaySeason(
      resolvedTheme !== "light" && new Date().getMonth() === 11,
    );
  }, [resolvedTheme]);

  return isHolidaySeason;
}

export { useIsHolidaySeason };
