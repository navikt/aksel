import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import {
  type RangeValidationT,
  type UseRangeDatepickerOptions,
  useRangeDatepicker,
} from "./useRangeDatepicker";

function RangeDatepickerHookHarness(
  props: UseRangeDatepickerOptions & {
    onValidate: (validation: RangeValidationT) => void;
  },
) {
  const { fromInputProps } = useRangeDatepicker(props);
  return (
    <input
      aria-label="from"
      value={fromInputProps.value}
      onChange={fromInputProps.onChange}
    />
  );
}

describe("useRangeDatepicker", () => {
  test("revalidates an existing end date when the start date changes", () => {
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        defaultSelected={{
          from: new Date(2024, 4, 20),
          to: new Date(2024, 4, 10),
        }}
        onValidate={onValidate}
      />,
    );

    fireEvent.change(screen.getByLabelText("from"), {
      target: { value: "05.05.2024" },
    });

    const validDate = {
      isDisabled: false,
      isWeekend: false,
      isEmpty: false,
      isInvalid: false,
      isBefore: false,
      isAfter: false,
      isValidDate: true,
    };

    expect(onValidate).toHaveBeenLastCalledWith({
      from: validDate,
      to: { ...validDate, isBeforeFrom: false },
    });
  });
});
