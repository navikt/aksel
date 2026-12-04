import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import type { DateRange } from "../../utils/components/date/Date.typeutils";
import {
  type RangeValidationT,
  type UseRangeDatepickerOptions,
  useRangeDatepicker,
} from "./useRangeDatepicker";

function RangeDatepickerHookHarness({
  onHookReady,
  ...props
}: UseRangeDatepickerOptions & {
  onValidate: (validation: RangeValidationT) => void;
  onHookReady?: (api: { onSelect: (range?: DateRange) => void }) => void;
}) {
  const { datepickerProps, toInputProps } = useRangeDatepicker(props);
  onHookReady?.({
    onSelect: datepickerProps.onSelect as (range?: DateRange) => void,
  });
  return (
    <input
      aria-label="to"
      value={toInputProps.value}
      onChange={toInputProps.onChange}
    />
  );
}

describe("useRangeDatepicker", () => {
  test("revalidates retained endpoints on calendar selection and constraint changes", () => {
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();
    let onSelect = (_range?: DateRange) => {};

    const { rerender } = render(
      <RangeDatepickerHookHarness
        disabled={[new Date(2024, 4, 15)]}
        defaultSelected={{
          from: new Date(2024, 4, 15),
          to: new Date(2024, 4, 20),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          onSelect = api.onSelect;
        }}
      />,
    );

    act(() => {
      onSelect({
        from: new Date(2024, 4, 15),
        to: new Date(2024, 4, 21),
      });
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isDisabled: true,
        }),
        to: expect.objectContaining({ isValidDate: true }),
      }),
    );

    rerender(
      <RangeDatepickerHookHarness
        disabled={[]}
        defaultSelected={{
          from: new Date(2024, 4, 15),
          to: new Date(2024, 4, 20),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          onSelect = api.onSelect;
        }}
      />,
    );

    fireEvent.change(screen.getByLabelText("to"), {
      target: { value: "22.05.2024" },
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: true,
          isDisabled: false,
        }),
        to: expect.objectContaining({ isValidDate: true }),
      }),
    );
  });
});
