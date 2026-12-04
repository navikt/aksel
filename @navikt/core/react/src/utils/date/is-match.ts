import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { isDate } from "date-fns/isDate";
import { isSameDay } from "date-fns/isSameDay";
import { isSameMonth } from "date-fns/isSameMonth";
import {
  type DateRange,
  type Matcher,
  isDateAfterType,
  isDateBeforeType,
  isDateRange,
} from "../components/date/Date.typeutils";

function isDateType(value: unknown): value is Date {
  return isDate(value);
}

function isArrayOfDates(value: unknown): value is Date[] {
  return Array.isArray(value) && value.every(isDate);
}

export function isMatch(day: Date, matchers: Matcher[]): boolean {
  return matchers.some((matcher: Matcher) => {
    if (isDateType(matcher)) {
      return isSameMonth(day, matcher);
    }
    if (isArrayOfDates(matcher)) {
      return matcher.some((matcherDay) => {
        return isSameMonth(matcherDay, day);
      });
    }
    if (isDateRange(matcher)) {
      return isDateInRange(day, matcher);
    }
    if (isDateAfterType(matcher) && isDateBeforeType(matcher)) {
      const matchesAfter = isMonthAfter(day, matcher.after);
      const matchesBefore = isMonthBefore(day, matcher.before);
      // Mirrors react-day-picker: before > after matches the months between, otherwise the months outside
      return differenceInCalendarDays(matcher.before, matcher.after) > 0
        ? matchesAfter && matchesBefore
        : matchesAfter || matchesBefore;
    }
    if (isDateAfterType(matcher)) {
      return isMonthAfter(day, matcher.after);
    }
    if (isDateBeforeType(matcher)) {
      return isMonthBefore(day, matcher.before);
    }
    if (typeof matcher === "function") {
      return matcher(day);
    }
    return false;
  });
}

function isMonthAfter(day: Date, after: Date): boolean {
  return isSameMonth(day, after) || differenceInCalendarDays(day, after) > 0;
}

function isMonthBefore(day: Date, before: Date): boolean {
  return isSameMonth(day, before) || differenceInCalendarDays(before, day) > 0;
}

export function isDateInRange(date: Date, range: DateRange): boolean {
  let { from, to } = range;
  if (!from) {
    return false;
  }
  if (!to && isSameDay(from, date)) {
    return true;
  }
  if (!to) {
    return false;
  }
  const isToBeforeFrom = differenceInCalendarDays(to, from) < 0;
  if (to && isToBeforeFrom) {
    [from, to] = [to, from];
  }

  if (isSameMonth(from, date) || isSameMonth(to, date)) {
    return true;
  }

  return (
    differenceInCalendarDays(date, from) >= 0 &&
    differenceInCalendarDays(to, date) >= 0
  );
}
