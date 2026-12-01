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
  test("does not commit inverted or out-of-range to date when from input changes", () => {
    const onRangeChange = vi.fn<(val?: DateRange) => void>();
    const onValidate = vi.fn<(val: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        locale="nb"
        fromDate={new Date(2024, 4, 1)}
        toDate={new Date(2024, 4, 31)}
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const fromInput = screen.getByLabelText("from");
    const toInput = screen.getByLabelText("to");

    // 1) Inverted range: to < from, then from moves closer but stays > to
    fireEvent.change(fromInput, { target: { value: "10.05.2024" } });
    fireEvent.change(toInput, { target: { value: "05.05.2024" } });
    fireEvent.change(fromInput, { target: { value: "08.05.2024" } });

    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 8),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: false,
          isBeforeFrom: true,
        }),
      }),
    );

    // Control: moving from before the typed to date commits the valid range
    fireEvent.change(fromInput, { target: { value: "02.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 2),
      to: new Date(2024, 4, 5),
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: true,
          isBeforeFrom: false,
        }),
      }),
    );

    // 2) Out-of-range to date: to > toDate, then from changes
    fireEvent.change(toInput, { target: { value: "05.06.2024" } });
    fireEvent.change(fromInput, { target: { value: "10.05.2024" } });

    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 10),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: false,
          isAfter: true,
        }),
      }),
    );
  });

  test("seeds accurate initial validation from defaultSelected, setSelected, and reset", () => {
    const onValidate = vi.fn<(val: RangeValidationT) => void>();
    let hookApi: {
      setSelected: (range?: DateRange) => void;
      reset: () => void;
    } = {
      setSelected: () => {},
      reset: () => {},
    };

    render(
      <RangeDatepickerHookHarness
        locale="nb"
        fromDate={new Date(2024, 4, 5)}
        toDate={new Date(2024, 4, 31)}
        disableWeekends
        disabled={[new Date(2024, 4, 15)]}
        defaultSelected={{
          from: new Date(2024, 4, 4), // Saturday + before fromDate
          to: new Date(2024, 4, 10),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          hookApi = api;
        }}
      />,
    );

    const fromInput = screen.getByLabelText("from");
    const toInput = screen.getByLabelText("to");

    // Changing `to` surfaces the seeded `validation.from`
    fireEvent.change(toInput, { target: { value: "13.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isWeekend: true,
          isBefore: true,
        }),
      }),
    );

    // setSelected with inverted range seeds `to.isBeforeFrom: true, isValidDate: false`
    act(() => {
      hookApi.setSelected({
        from: new Date(2024, 4, 20),
        to: new Date(2024, 4, 10),
      });
    });
    fireEvent.change(fromInput, { target: { value: "not-a-date" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isInvalid: true,
        }),
        to: expect.objectContaining({
          isValidDate: false,
          isBeforeFrom: true,
        }),
      }),
    );

    // setSelected with disabled from date seeds `from.isDisabled: true, isValidDate: false`
    act(() => {
      hookApi.setSelected({
        from: new Date(2024, 4, 15),
        to: new Date(2024, 4, 20),
      });
    });
    fireEvent.change(toInput, { target: { value: "21.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isDisabled: true,
        }),
      }),
    );

    // reset restores initial validation from defaultSelected
    act(() => {
      hookApi.reset();
    });
    fireEvent.change(toInput, { target: { value: "13.05.2024" } });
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
});
