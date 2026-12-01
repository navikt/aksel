import type { Locale } from "date-fns";
import { format } from "date-fns/format";
import React, { useEffect, useRef } from "react";
import type { CalendarDay, Modifiers } from "react-day-picker";
import { cl } from "../../utils/helpers";

const DatePickerDayButton = ({
  day,
  modifiers,
  locale,
  children,
  ...rest
}: {
  day: CalendarDay;
  modifiers: Modifiers;
  locale: Locale;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const ref = useRef<HTMLButtonElement>(null);
  const outside = modifiers.outside;
  const selected = modifiers.selected && !outside;

  useEffect(() => {
    if (modifiers.focused && !outside) {
      ref.current?.focus();
    }
  }, [modifiers.focused, outside]);

  if (modifiers.hidden) {
    return null;
  }

  return (
    <button
      {...rest}
      {...(outside && { disabled: true, tabIndex: -1, "aria-hidden": true })}
      ref={ref}
      aria-pressed={!!selected}
      aria-label={format(day.date, "cccc d", {
        locale,
      })}
      data-pressed={selected}
      data-today={(!outside && modifiers.today) || undefined}
      className={cl(rest.className, {
        "rdp-day_disabled": modifiers.disabled || outside,
        "rdp-day_selected": selected,
        "rdp-day_range_start": !outside && modifiers.range_start,
        "rdp-day_range_middle": !outside && modifiers.range_middle,
        "rdp-day_range_end": !outside && modifiers.range_end,
        "rdp-day__range-hover-middle": !outside && modifiers.hoverRange,
        "rdp-day_today": !outside && modifiers.today,
        "rdp-day_outside": outside,
        "rdp-day__weekend": modifiers.weekend,
      })}
      type="button"
    >
      <div className="rdp-day__inner">{children}</div>
    </button>
  );
};

export { DatePickerDayButton };
