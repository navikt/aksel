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
    />
  );
}

describe("useMonthpicker", () => {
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
