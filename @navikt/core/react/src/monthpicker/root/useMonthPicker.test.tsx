import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import {
  type MonthValidationT,
  type UseMonthPickerOptions,
  useMonthpicker,
} from "./useMonthPicker";

function MonthPickerHookHarness(props: UseMonthPickerOptions) {
  const { inputProps } = useMonthpicker(props);
  return (
    <input
      aria-label="month"
      value={inputProps.value}
      onChange={inputProps.onChange}
      onFocus={inputProps.onFocus}
    />
  );
}

describe("useMonthpicker", () => {
  test("reports invalid for unparseable input and not for disabled months", () => {
    const onValidate = vi.fn<(val: MonthValidationT) => void>();

    render(
      <MonthPickerHookHarness
        locale="nb"
        disabled={[new Date(2022, 8, 1)]}
        onValidate={onValidate}
      />,
    );

    const input = screen.getByLabelText("month");
    fireEvent.change(input, { target: { value: "not-a-month" } });
    expect(onValidate).toHaveBeenLastCalledWith({
      isValidMonth: false,
      isInvalid: true,
      isDisabled: false,
      isEmpty: false,
      isBefore: false,
      isAfter: false,
    });

    fireEvent.change(input, { target: { value: "09.2022" } });
    expect(onValidate).toHaveBeenLastCalledWith({
      isValidMonth: false,
      isInvalid: false,
      isDisabled: true,
      isEmpty: false,
      isBefore: false,
      isAfter: false,
    });
  });

  test("accepts boundary months when bounds fall mid-month", () => {
    const onValidate = vi.fn<(val: MonthValidationT) => void>();
    const onMonthChange = vi.fn<(date?: Date) => void>();

    render(
      <MonthPickerHookHarness
        locale="nb"
        fromDate={new Date(2019, 7, 23)}
        toDate={new Date(2024, 1, 23)}
        onValidate={onValidate}
        onMonthChange={onMonthChange}
      />,
    );

    const input = screen.getByLabelText("month");
    fireEvent.change(input, { target: { value: "08.2019" } });
    expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2019, 7, 1));
    expect(onValidate).toHaveBeenLastCalledWith({
      isValidMonth: true,
      isInvalid: false,
      isDisabled: false,
      isEmpty: false,
      isBefore: false,
      isAfter: false,
    });

    fireEvent.change(input, { target: { value: "02.2024" } });
    expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2024, 1, 1));
    expect(onValidate).toHaveBeenLastCalledWith({
      isValidMonth: true,
      isInvalid: false,
      isDisabled: false,
      isEmpty: false,
      isBefore: false,
      isAfter: false,
    });

    fireEvent.change(input, { target: { value: "07.2019" } });
    expect(onMonthChange).toHaveBeenLastCalledWith(undefined);
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({ isValidMonth: false, isBefore: true }),
    );

    fireEvent.change(input, { target: { value: "03.2024" } });
    expect(onMonthChange).toHaveBeenLastCalledWith(undefined);
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({ isValidMonth: false, isAfter: true }),
    );
  });

  test("rejects a month when a disabled day matcher falls within it", () => {
    const onValidate = vi.fn<(val: MonthValidationT) => void>();
    const onMonthChange = vi.fn<(date?: Date) => void>();

    render(
      <MonthPickerHookHarness
        locale="nb"
        fromDate={new Date(2024, 4, 15)}
        toDate={new Date(2024, 5, 30)}
        disabled={[new Date(2024, 4, 20)]}
        onValidate={onValidate}
        onMonthChange={onMonthChange}
      />,
    );

    fireEvent.change(screen.getByLabelText("month"), {
      target: { value: "05.2024" },
    });

    expect(onMonthChange).toHaveBeenLastCalledWith(undefined);
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        isValidMonth: false,
        isDisabled: true,
      }),
    );
  });
});
