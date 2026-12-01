import type { Locale } from "date-fns";
import React from "react";
import { type DayProps, useDayPicker } from "react-day-picker";
import { omit } from "../../utils-external";
import { DatePickerDayButton } from "../day-button/DatePickerDayButtonInternal";

const DatePickerDayCell = ({
  day,
  modifiers,
  locale,
  children,
  ...rest
}: DayProps & { locale: Locale }) => {
  const { classNames } = useDayPicker();
  const outside = day.outside;
  const selected = !outside && modifiers.selected;
  const hidden = !outside && modifiers.hidden;
  const disabled = outside || modifiers.disabled;

  return (
    <td
      {...omit(rest, ["role"])}
      className="rdp-cell"
      aria-selected={selected}
      data-selected={selected}
      data-hidden={hidden}
      data-disabled={disabled}
    >
      {/* RDP renders no button for adjacent days beyond fromDate/toDate, so we render them ourselves to fill the grid. */}
      {outside ? (
        <DatePickerDayButton
          day={day}
          modifiers={{ ...modifiers, hidden: false }}
          locale={locale}
          className={classNames.day_button}
        >
          {day.date.getDate()}
        </DatePickerDayButton>
      ) : (
        children
      )}
    </td>
  );
};

export { DatePickerDayCell };
