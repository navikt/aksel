import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { isWeekend } from "date-fns/isWeekend";
import { type Matcher, dateMatchModifiers } from "react-day-picker";
import { isValidDate } from "./check-dates";

type ValidateDateOptions = {
  fromDate?: Date;
  toDate?: Date;
  disabled?: Matcher[];
  disableWeekends?: boolean;
  isEmpty?: boolean;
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
  const isEmpty = Boolean(opt?.isEmpty);
  const isInvalid = !valid;
  const isWeekendDay =
    valid && Boolean(opt?.disableWeekends && isWeekend(date));
  const isDisabled =
    valid && Boolean(opt?.disabled && dateMatchModifiers(date, opt.disabled));
  const isBefore =
    valid &&
    Boolean(opt?.fromDate && differenceInCalendarDays(opt.fromDate, date) > 0);
  const isAfter =
    valid &&
    Boolean(opt?.toDate && differenceInCalendarDays(date, opt.toDate) > 0);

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
