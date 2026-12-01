import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { endOfMonth } from "date-fns/endOfMonth";
import { isWeekend } from "date-fns/isWeekend";
import { startOfMonth } from "date-fns/startOfMonth";
import { type Matcher, dateMatchModifiers } from "react-day-picker";
import type { Matcher as MonthMatcher } from "../components/date/Date.typeutils";
import { isValidDate } from "./check-dates";
import { isMatch } from "./is-match";

type ValidateDateOptions = {
  fromDate?: Date;
  toDate?: Date;
  disabled?: Matcher[];
  disableWeekends?: boolean;
  isEmpty?: boolean;
  granularity?: "day" | "month";
};

type DateValidationResult = {
  isValidDate: boolean;
  isDisabled: boolean;
  isWeekend: boolean;
  isEmpty: boolean;
  isInvalid: boolean;
  isBefore: boolean;
  isAfter: boolean;
};

type RangeToValidationResult = DateValidationResult & {
  isBeforeFrom: boolean;
};

function validateDate(
  date: Date,
  opt?: ValidateDateOptions,
): DateValidationResult {
  const valid = isValidDate(date);
  const isMonth = opt?.granularity === "month";
  const fromBound =
    opt?.fromDate && isMonth ? startOfMonth(opt.fromDate) : opt?.fromDate;
  const toBound = opt?.toDate && isMonth ? endOfMonth(opt.toDate) : opt?.toDate;
  const isEmpty = Boolean(opt?.isEmpty);
  const isInvalid = !valid;
  const isWeekendDay =
    valid && !isMonth && Boolean(opt?.disableWeekends && isWeekend(date));
  const isDisabled =
    valid &&
    Boolean(
      opt?.disabled &&
      (isMonth
        ? isMatch(date, opt.disabled as MonthMatcher[])
        : dateMatchModifiers(date, opt.disabled)),
    );
  const isBefore =
    valid &&
    Boolean(fromBound && differenceInCalendarDays(fromBound, date) > 0);
  const isAfter =
    valid && Boolean(toBound && differenceInCalendarDays(date, toBound) > 0);

  return {
    isValidDate:
      valid &&
      !isEmpty &&
      !isWeekendDay &&
      !isDisabled &&
      !isBefore &&
      !isAfter,
    isDisabled,
    isWeekend: isWeekendDay,
    isEmpty,
    isInvalid,
    isBefore,
    isAfter,
  };
}

function validateToDate(
  date: Date,
  from: Date | undefined,
  opt?: ValidateDateOptions,
): RangeToValidationResult {
  const base = validateDate(date, opt);
  const isBeforeFrom =
    !base.isInvalid &&
    Boolean(from && differenceInCalendarDays(from, date) > 0);

  return {
    ...base,
    isBeforeFrom,
    isValidDate: base.isValidDate && !isBeforeFrom,
  };
}

export { validateDate, validateToDate };
export type {
  DateValidationResult,
  RangeToValidationResult,
  ValidateDateOptions,
};
