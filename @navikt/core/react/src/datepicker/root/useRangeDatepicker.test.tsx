import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import type { DateRange } from "../../utils/components/date/Date.typeutils";
import {
  type RangeValidationT,
  type UseRangeDatepickerOptions,
  useRangeDatepicker,
} from "./useRangeDatepicker";

function RangeDatepickerHookHarness(
  props: UseRangeDatepickerOptions & {
    onRangeChange: (range?: DateRange) => void;
    onValidate: (validation: RangeValidationT) => void;
  },
) {
  const { fromInputProps, toInputProps } = useRangeDatepicker(props);
  return (
    <div>
      <input
        aria-label="from"
        value={fromInputProps.value}
        onChange={fromInputProps.onChange}
      />
      <input
        aria-label="to"
        value={toInputProps.value}
        onChange={toInputProps.onChange}
      />
    </div>
  );
}

describe("useRangeDatepicker", () => {
  test("retains and revalidates the end date without parsing its display format", () => {
    const onRangeChange = vi.fn<(range?: DateRange) => void>();
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        locale="nb"
        inputFormat="MM/dd/yyyy"
        disabled={[new Date(2024, 4, 6)]}
        defaultSelected={{
          from: new Date(2024, 4, 1),
          to: new Date(2024, 4, 6),
        }}
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const from = screen.getByLabelText("from");
    const to = screen.getByLabelText("to");
    expect(to).toHaveValue("05/06/2024");

    fireEvent.change(from, { target: { value: "02.05.2024" } });
    fireEvent.change(from, { target: { value: "03.05.2024" } });

    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 3),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({ isValidDate: false, isDisabled: true }),
      }),
    );
    expect(to).toHaveValue("05/06/2024");
  });

  test("keeps a rejected end date while the start date is cleared and retyped", () => {
    const onRangeChange = vi.fn<(range?: DateRange) => void>();
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const from = screen.getByLabelText("from");
    const to = screen.getByLabelText("to");
    fireEvent.change(from, { target: { value: "10.05.2024" } });
    fireEvent.change(to, { target: { value: "05.05.2024" } });
    fireEvent.change(from, { target: { value: "" } });

    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: undefined,
      to: new Date(2024, 4, 5),
    });
    expect(to).toHaveValue("05.05.2024");
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isEmpty: true }),
        to: expect.objectContaining({ isValidDate: true }),
      }),
    );

    fireEvent.change(from, { target: { value: "08.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 8),
      to: undefined,
    });
    expect(to).toHaveValue("05.05.2024");
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        to: expect.objectContaining({ isValidDate: false, isBeforeFrom: true }),
      }),
    );

    fireEvent.change(from, { target: { value: "02.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 2),
      to: new Date(2024, 4, 5),
    });
  });

  test("preserves a rejected end date while the start year is typed incrementally", () => {
    const onRangeChange = vi.fn<(range?: DateRange) => void>();
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const from = screen.getByLabelText("from");
    const to = screen.getByLabelText("to");
    fireEvent.change(from, { target: { value: "10.05.2024" } });
    fireEvent.change(to, { target: { value: "05.05.2024" } });

    fireEvent.change(from, { target: { value: "08.05.20" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2020, 4, 8),
      to: new Date(2024, 4, 5),
    });

    fireEvent.change(from, { target: { value: "08.05.202" } });
    fireEvent.change(from, { target: { value: "08.05.2024" } });

    expect(to).toHaveValue("05.05.2024");
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 8),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        to: expect.objectContaining({
          isValidDate: false,
          isBeforeFrom: true,
        }),
      }),
    );
  });
});
