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
  onRangeChange?: (range?: DateRange) => void;
  onValidate?: (validation: RangeValidationT) => void;
  onHookReady?: (api: {
    setSelected: (range?: DateRange) => void;
    reset: () => void;
  }) => void;
}) {
  const { fromInputProps, toInputProps, setSelected, reset } =
    useRangeDatepicker(props);
  onHookReady?.({ setSelected, reset });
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
  test("does not commit an inverted or out-of-bounds typed end date", () => {
    const onRangeChange = vi.fn<(range?: DateRange) => void>();
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        fromDate={new Date(2024, 4, 1)}
        toDate={new Date(2024, 4, 31)}
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const from = screen.getByLabelText("from");
    const to = screen.getByLabelText("to");
    fireEvent.change(from, { target: { value: "10.05.2024" } });
    fireEvent.change(to, { target: { value: "05.05.2024" } });
    fireEvent.change(from, { target: { value: "08.05.2024" } });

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

    fireEvent.change(from, { target: { value: "02.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 2),
      to: new Date(2024, 4, 5),
    });

    fireEvent.change(to, { target: { value: "05.06.2024" } });
    fireEvent.change(from, { target: { value: "10.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 10),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        to: expect.objectContaining({ isValidDate: false, isAfter: true }),
      }),
    );
  });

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

  test("seeds full validation for invalid preselected endpoints and reset", () => {
    const onValidate = vi.fn<(validation: RangeValidationT) => void>();
    let hookApi: {
      setSelected: (range?: DateRange) => void;
      reset: () => void;
    } = { setSelected: () => {}, reset: () => {} };

    render(
      <RangeDatepickerHookHarness
        fromDate={new Date(2024, 4, 5)}
        disableWeekends
        disabled={[new Date(2024, 4, 15)]}
        defaultSelected={{
          from: new Date(2024, 4, 4),
          to: new Date(2024, 4, 10),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          hookApi = api;
        }}
      />,
    );

    const to = screen.getByLabelText("to");
    fireEvent.change(to, { target: { value: "13.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isWeekend: true,
          isBefore: true,
        }),
      }),
    );

    act(() => {
      hookApi.setSelected({
        from: new Date(2024, 4, 15),
        to: new Date(2024, 4, 20),
      });
    });
    fireEvent.change(to, { target: { value: "21.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: false, isDisabled: true }),
      }),
    );

    act(() => {
      hookApi.reset();
    });
    fireEvent.change(to, { target: { value: "13.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isWeekend: true,
          isBefore: true,
        }),
      }),
    );
  });

  test("revalidates a reversed preselected end date when start is corrected", () => {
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
      target: { value: "06.05.2024" },
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        to: expect.objectContaining({
          isValidDate: true,
          isBeforeFrom: false,
        }),
      }),
    );
  });
});
