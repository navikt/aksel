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
});
