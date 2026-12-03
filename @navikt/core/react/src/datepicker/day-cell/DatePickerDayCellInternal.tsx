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
  const { classNames, dayPickerProps } = useDayPicker();

  return (
    <td {...omit(rest, ["role"])} className="rdp-cell">
      {/* RDP renders no button for adjacent days beyond fromDate/toDate, so we render them ourselves to fill the grid. */}
      {day.outside && modifiers.hidden && dayPickerProps.showOutsideDays ? (
        <DatePickerDayButton
          day={day}
          modifiers={{ ...modifiers, hidden: false }}
          locale={locale}
          className={classNames.day_button}
          disabled
          tabIndex={-1}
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
