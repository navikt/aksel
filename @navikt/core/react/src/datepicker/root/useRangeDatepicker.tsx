import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { isSameDay } from "date-fns/isSameDay";
import React, { useRef, useState } from "react";
import { getLocaleFromString } from "../../utils/components/date/Date.locale";
import type { DateRange } from "../../utils/components/date/Date.typeutils";
import type { DateInputProps } from "../../utils/components/date/input/DateInput";
import {
  formatDateForInput,
  isValidDate,
  parseDate,
  validateDate,
  validateToDate,
} from "../../utils/date";
import { focusElement } from "../../utils/helpers/focus";
import { useDateLocale } from "../../utils/i18n/i18n.hooks";
import type { DatePickerProps } from "./DatePickerRoot";
import type { DateValidationT, UseDatepickerOptions } from "./useDatepicker";

export type RangeValidationT = {
  from: DateValidationT;
  to: DateValidationT & { isBeforeFrom?: boolean };
};

const getValidationMessage = (from = {}, to = {}): RangeValidationT => ({
  from: {
    isDisabled: false,
    isWeekend: false,
    isEmpty: false,
    isInvalid: false,
    isBefore: false,
    isAfter: false,
    isValidDate: true,
    ...from,
  },
  to: {
    isDisabled: false,
    isWeekend: false,
    isEmpty: false,
    isInvalid: false,
    isBefore: false,
    isAfter: false,
    isBeforeFrom: false,
    isValidDate: true,
    ...to,
  },
});

export interface UseRangeDatepickerOptions extends Omit<
  UseDatepickerOptions,
  "defaultSelected" | "onDateChange" | "onValidate"
> {
  /**
   * The initially selected DateRange
   */
  defaultSelected?: DateRange;
  /**
   * Callback for changed state
   */
  onRangeChange?: (val?: DateRange) => void;
  /**
   * validation-callback
   */
  onValidate?: (val: RangeValidationT) => void;
}

interface UseRangeDatepickerValue {
  /**
   * Use: <DatePicker {...datepickerProps}/>
   */
  datepickerProps: DatePickerProps;
  /**
   * Use: <DatePicker.Input label="from" {...fromInputProps}/>
   */
  fromInputProps: Pick<
    DateInputProps,
    "onChange" | "onFocus" | "onBlur" | "value" | "callerName"
  > & {
    /**
     * @private
     */
    setAnchorRef: React.Dispatch<
      React.SetStateAction<HTMLButtonElement | null>
    >;
  };
  /**
   * Use: <DatePicker.Input label="to" {...toInputProps}/>
   */
  toInputProps: Pick<
    DateInputProps,
    "onChange" | "onFocus" | "onBlur" | "value" | "callerName"
  > & {
    /**
     * @private
     */
    setAnchorRef?: React.Dispatch<
      React.SetStateAction<HTMLButtonElement | null>
    >;
  };
  /**
   * Resets all states (callback)
   */
  reset: () => void;
  /**
   * Currently selected DateRange
   * Up to user to validate values
   */
  selectedRange?: DateRange;
  /**
   * Manually override currently selected day
   */
  setSelected: (date?: DateRange) => void;
}

const RANGE = {
  FROM: "FROM",
  TO: "TO",
} as const;

type RangeT = (typeof RANGE)[keyof typeof RANGE];

const initialValidation = (
  range?: DateRange,
  opt?: UseRangeDatepickerOptions,
): RangeValidationT => {
  const fromVal = range?.from
    ? validateDate(range.from, opt)
    : { isEmpty: true, isValidDate: false };
  const toVal = range?.to
    ? validateToDate(range.to, range.from, opt)
    : { isEmpty: true, isValidDate: false };

  return getValidationMessage(fromVal, toVal);
};

/**
 *
 * @see 🏷️ {@link UseRangeDatepickerOptions}
 * @see 🏷️ {@link UseRangeDatepickerValue}
 * @see 🏷️ {@link RangeValidationT}
 * @example
 * const { datepickerProps, fromInputProps, toInputProps } = useRangeDatepicker({
 *   fromDate: new Date("Aug 23 2019"),
 *   onRangeChange: console.log,
 *   onValidate: console.log,
 * });
 */
export const useRangeDatepicker = (
  opt: UseRangeDatepickerOptions = {},
): UseRangeDatepickerValue => {
  const {
    locale: _locale,
    defaultSelected: _defaultSelected,
    // oxlint-disable-next-line react/purity -- Defaults `today` to the current date.
    today = new Date(),
    fromDate,
    toDate,
    disabled,
    disableWeekends,
    onRangeChange,
    inputFormat,
    onValidate,
    defaultMonth,
    allowTwoDigitYear = true,
  } = opt;

  const [anchorRef, setAnchorRef] = useState<HTMLButtonElement | null>(null);

  const localeFromProvider = useDateLocale();
  const locale = _locale ? getLocaleFromString(_locale) : localeFromProvider;

  const [defaultSelected, setDefaultSelected] = useState(_defaultSelected);

  // Initialize states
  const [month, setMonth] = useState(
    defaultSelected?.from || defaultSelected?.to || defaultMonth || today,
  );
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(
    defaultSelected ?? { from: undefined, to: undefined },
  );

  const [fromInputValue, setFromInputValue] = useState(
    defaultSelected?.from
      ? formatDateForInput(defaultSelected.from, locale, "date", inputFormat)
      : "",
  );

  const [toInputValue, setToInputValue] = useState(
    defaultSelected?.to
      ? formatDateForInput(defaultSelected.to, locale, "date", inputFormat)
      : "",
  );
  const toCandidateRef = useRef<Date | undefined>(defaultSelected?.to);
  // True when `to` was committed from a rejected candidate by a `from` edit, not confirmed by the user
  const toPromotedRef = useRef(false);

  const [validation, setValidation] = useState<RangeValidationT>(
    initialValidation(selectedRange, opt),
  );

  const [open, setOpen] = useState(false);

  const updateRange = (range?: DateRange) => {
    onRangeChange?.(range);
    setSelectedRange(range);
  };

  const updateValidation = (
    from: Partial<RangeValidationT["from"]> = {},
    to: Partial<RangeValidationT["to"]> = {},
  ) => {
    const msg = getValidationMessage(from, to);
    setValidation(msg);
    onValidate?.(msg);
  };

  const reset = () => {
    updateRange(defaultSelected ?? { from: undefined, to: undefined });
    setMonth(
      defaultSelected?.from || defaultSelected?.to || defaultMonth || today,
    );
    setValidation(
      initialValidation(
        defaultSelected ?? { from: undefined, to: undefined },
        opt,
      ),
    );
    setFromInputValue(
      defaultSelected?.from
        ? formatDateForInput(defaultSelected.from, locale, "date", inputFormat)
        : "",
    );
    setToInputValue(
      defaultSelected?.to
        ? formatDateForInput(defaultSelected.to, locale, "date", inputFormat)
        : "",
    );
    toCandidateRef.current = defaultSelected?.to;
    toPromotedRef.current = false;
    setDefaultSelected(_defaultSelected);
  };

  const setSelected = (range?: DateRange) => {
    updateRange(range);
    setFromInputValue(
      range?.from
        ? formatDateForInput(range.from, locale, "date", inputFormat)
        : "",
    );
    setToInputValue(
      range?.to
        ? formatDateForInput(range?.to, locale, "date", inputFormat)
        : "",
    );
    toCandidateRef.current = range?.to;
    toPromotedRef.current = false;
    setValidation(initialValidation(range, opt));
  };

  const handleFocus = (e, src: RangeT) => {
    if (e.target.readOnly) {
      return;
    }
    const day = parseDate(
      e.target.value,
      today,
      locale,
      "date",
      allowTwoDigitYear,
    );
    if (isValidDate(day)) {
      src === RANGE.FROM
        ? setFromInputValue(
            formatDateForInput(day, locale, "date", inputFormat),
          )
        : setToInputValue(formatDateForInput(day, locale, "date", inputFormat));

      const isBefore =
        fromDate && day && differenceInCalendarDays(fromDate, day) > 0;
      const isAfter =
        toDate && day && differenceInCalendarDays(day, toDate) > 0;

      !isBefore && !isAfter && setMonth(day);
    }
  };

  const handleBlur = (e, src: RangeT) => {
    const day = parseDate(
      e.target.value,
      today,
      locale,
      "date",
      allowTwoDigitYear,
    );
    if (!isValidDate(day)) {
      return;
    }

    if (src === RANGE.FROM) {
      setFromInputValue(formatDateForInput(day, locale, "date", inputFormat));
    } else if (src === RANGE.TO) {
      setToInputValue(formatDateForInput(day, locale, "date", inputFormat));
    }
  };

  const handleSelect = (range) => {
    if (range?.from && range?.to) {
      if (!isSameDay(range.from, range.to)) {
        setOpen(false);
        anchorRef?.focus();
      }
    }

    toCandidateRef.current = range?.to;
    toPromotedRef.current = false;

    setFromInputValue(
      range?.from
        ? formatDateForInput(range.from, locale, "date", inputFormat)
        : "",
    );
    setToInputValue(
      range?.to
        ? formatDateForInput(range.to, locale, "date", inputFormat)
        : "",
    );

    updateRange({ from: range?.from, to: range?.to });
    const nextValidation = initialValidation(range, {
      fromDate,
      toDate,
      disabled,
      disableWeekends,
    });
    updateValidation(nextValidation.from, nextValidation.to);
  };

  const fromChange = (val: string = "", day: Date) => {
    setFromInputValue(val);
    const validationOpt = {
      fromDate,
      toDate,
      disabled,
      disableWeekends,
    };
    const fromValidationResult = validateDate(day, {
      ...validationOpt,
      isEmpty: !val,
    });
    if (!fromValidationResult.isValidDate) {
      const toDateCandidate = selectedRange?.to ?? toCandidateRef.current;
      if (toDateCandidate) {
        const toValidationResult = validateToDate(
          toDateCandidate,
          undefined,
          validationOpt,
        );
        updateRange({
          from: undefined,
          to:
            selectedRange?.to && toValidationResult.isValidDate
              ? selectedRange.to
              : undefined,
        });
        updateValidation(fromValidationResult, toValidationResult);
        return;
      }
      updateRange({ ...selectedRange, from: undefined });
      updateValidation(fromValidationResult, validation.to);
      return;
    }

    // A promoted `to` is revalidated below instead of being overwritten, so
    // intermediate input (e.g. two-digit year "08.05.20") can't discard it
    if (
      selectedRange?.to &&
      !toPromotedRef.current &&
      differenceInCalendarDays(day, selectedRange?.to) > 0
    ) {
      toCandidateRef.current = day;
      toPromotedRef.current = false;
      updateRange({ to: day, from: day });
      setToInputValue(formatDateForInput(day, locale, "date", inputFormat));
      setMonth(day);
      updateValidation();
      return;
    }

    const toDateCandidate = selectedRange?.to ?? toCandidateRef.current;
    if (toDateCandidate) {
      const toValidationResult = validateToDate(
        toDateCandidate,
        day,
        validationOpt,
      );
      toPromotedRef.current =
        toValidationResult.isValidDate &&
        (!selectedRange?.to || toPromotedRef.current);
      updateRange({
        from: day,
        to: toValidationResult.isValidDate ? toDateCandidate : undefined,
      });
      updateValidation({}, toValidationResult);
      setMonth(day);
      return;
    }

    updateRange({ ...selectedRange, from: day });
    updateValidation({}, validation.to);
    setMonth(day);
  };

  const toChange = (val: string = "", day: Date) => {
    setToInputValue(val);
    toCandidateRef.current = isValidDate(day) ? day : undefined;
    toPromotedRef.current = false;

    const validationOpt = {
      fromDate,
      toDate,
      disabled,
      disableWeekends,
    };
    const fromValidationResult = selectedRange?.from
      ? validateDate(selectedRange.from, validationOpt)
      : validation.from;
    const toValidationResult = validateToDate(day, selectedRange?.from, {
      ...validationOpt,
      isEmpty: !val,
    });
    if (!toValidationResult.isValidDate) {
      updateRange({ from: selectedRange?.from, to: undefined });
      updateValidation(fromValidationResult, toValidationResult);
      return;
    }

    updateRange({ from: selectedRange?.from, to: day });
    updateValidation(fromValidationResult, {});
    setMonth(day);
  };

  /* live-update datepicker based on changes in inputfields */
  const handleChange = (e, src: RangeT) => {
    const day = parseDate(
      e.target.value,
      today,
      locale,
      "date",
      allowTwoDigitYear,
    );

    return src === RANGE.FROM
      ? fromChange(e.target.value, day)
      : toChange(e.target.value, day);
  };

  const datepickerProps = {
    month,
    onMonthChange: setMonth,
    onSelect: handleSelect,
    selected: selectedRange,
    locale: _locale,
    fromDate,
    toDate,
    today,
    mode: "range" as const,
    open,
    onOpenToggle: () => setOpen((x) => !x),
    onClose: () => {
      setOpen(false);
      /* Delay focus to allow "open"-button to update title before focus */
      queueMicrotask(() =>
        focusElement(anchorRef, { sync: false, preventScroll: true }),
      );
    },
    disabled,
    disableWeekends,
  };

  const fromInputProps = {
    onChange: (e) => handleChange(e, RANGE.FROM),
    onFocus: (e) => handleFocus(e, RANGE.FROM),
    onBlur: (e) => handleBlur(e, RANGE.FROM),
    value: fromInputValue,
    setAnchorRef,
    callerName: "from" as const,
  };

  const toInputProps = {
    onChange: (e) => handleChange(e, RANGE.TO),
    onFocus: (e) => handleFocus(e, RANGE.TO),
    onBlur: (e) => handleBlur(e, RANGE.TO),
    value: toInputValue,
    setAnchorRef,
    callerName: "to" as const,
  };

  return {
    datepickerProps,
    fromInputProps,
    toInputProps,
    reset,
    selectedRange,
    setSelected,
  };
};
