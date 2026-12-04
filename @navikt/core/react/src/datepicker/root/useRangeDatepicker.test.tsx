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
    onSelect: (range?: DateRange) => void;
  }) => void;
}) {
  const { datepickerProps, fromInputProps, toInputProps, setSelected, reset } =
    useRangeDatepicker(props);

  onHookReady?.({
    setSelected,
    reset,
    onSelect: datepickerProps.onSelect as (range?: DateRange) => void,
  });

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

  test("does not promote or overwrite rejected to date when clearing and retyping from", () => {
    const onRangeChange = vi.fn<(val?: DateRange) => void>();
    const onValidate = vi.fn<(val: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        fromDate={new Date(2024, 4, 1)}
        toDate={new Date(2024, 4, 31)}
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const fromInput = screen.getByLabelText("from");
    const toInput = screen.getByLabelText("to");

    fireEvent.change(fromInput, { target: { value: "10.05.2024" } });
    fireEvent.change(toInput, { target: { value: "05.05.2024" } });

    // Clearing `from` must not promote the rejected `to` candidate into selectedRange
    fireEvent.change(fromInput, { target: { value: "" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: undefined,
      to: undefined,
    });
    expect(toInput).toHaveValue("05.05.2024");
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: false, isEmpty: true }),
        to: expect.objectContaining({
          isValidDate: true,
          isBeforeFrom: false,
        }),
      }),
    );

    // Retyping `from` > rejected `to` must keep `to` rejected and untouched
    fireEvent.change(fromInput, { target: { value: "08.05.2024" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 8),
      to: undefined,
    });
    expect(toInput).toHaveValue("05.05.2024");
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: false,
          isBeforeFrom: true,
        }),
      }),
    );

    // Control: retyping `from` <= rejected `to` commits the valid range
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
  });

  test("keeps rejected to date when retyping from passes through a two-digit year", () => {
    const onRangeChange = vi.fn<(val?: DateRange) => void>();
    const onValidate = vi.fn<(val: RangeValidationT) => void>();

    render(
      <RangeDatepickerHookHarness
        onRangeChange={onRangeChange}
        onValidate={onValidate}
      />,
    );

    const fromInput = screen.getByLabelText("from");
    const toInput = screen.getByLabelText("to");

    fireEvent.change(fromInput, { target: { value: "10.05.2024" } });
    fireEvent.change(toInput, { target: { value: "05.05.2024" } });

    // "08.05.20" parses as 2020, so the rejected `to` becomes a valid range for a moment
    fireEvent.change(fromInput, { target: { value: "08.05.20" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2020, 4, 8),
      to: new Date(2024, 4, 5),
    });

    fireEvent.change(fromInput, { target: { value: "08.05.202" } });
    fireEvent.change(fromInput, { target: { value: "08.05.2024" } });

    expect(toInput).toHaveValue("05.05.2024");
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
  });

  test("seeds accurate initial validation from defaultSelected, setSelected, and reset", () => {
    const onValidate = vi.fn<(val: RangeValidationT) => void>();
    let hookApi: {
      setSelected: (range?: DateRange) => void;
      reset: () => void;
      onSelect: (range?: DateRange) => void;
    } = {
      setSelected: () => {},
      reset: () => {},
      onSelect: () => {},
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

    // setSelected with inverted range: correcting `from` before `to` clears `isBeforeFrom`
    act(() => {
      hookApi.setSelected({
        from: new Date(2024, 4, 20),
        to: new Date(2024, 4, 10),
      });
    });
    fireEvent.change(fromInput, { target: { value: "06.05.2024" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: true,
          isBeforeFrom: false,
        }),
      }),
    );

    // Clearing `from` on an inverted range clears the impossible `to.isBeforeFrom`
    act(() => {
      hookApi.setSelected({
        from: new Date(2024, 4, 20),
        to: new Date(2024, 4, 10),
      });
    });
    fireEvent.change(fromInput, { target: { value: "" } });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({
          isValidDate: false,
          isEmpty: true,
        }),
        to: expect.objectContaining({
          isValidDate: true,
          isBeforeFrom: false,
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

  test("retains rejected to candidate across from edits without reparsing custom inputFormat", () => {
    const onRangeChange = vi.fn<(val?: DateRange) => void>();
    const onValidate = vi.fn<(val: RangeValidationT) => void>();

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

    const fromInput = screen.getByLabelText("from");
    const toInput = screen.getByLabelText("to");
    expect(toInput).toHaveValue("05/06/2024");

    fireEvent.change(fromInput, { target: { value: "02.05.2024" } });
    fireEvent.change(fromInput, { target: { value: "03.05.2024" } });

    expect(onRangeChange).toHaveBeenLastCalledWith({
      from: new Date(2024, 4, 3),
      to: undefined,
    });
    expect(onValidate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        from: expect.objectContaining({ isValidDate: true }),
        to: expect.objectContaining({
          isValidDate: false,
          isDisabled: true,
        }),
      }),
    );
  });

  test("revalidates retained endpoints on calendar selection and when constraints relax", () => {
    const onValidate = vi.fn<(val: RangeValidationT) => void>();
    let hookApi: {
      setSelected: (range?: DateRange) => void;
      reset: () => void;
      onSelect: (range?: DateRange) => void;
    } = {
      setSelected: () => {},
      reset: () => {},
      onSelect: () => {},
    };

    const { rerender } = render(
      <RangeDatepickerHookHarness
        locale="nb"
        disabled={[new Date(2024, 4, 15)]}
        defaultSelected={{
          from: new Date(2024, 4, 15),
          to: new Date(2024, 4, 20),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          hookApi = api;
        }}
      />,
    );

    // Calendar selection must not clear an invalid/disabled retained `from`
    act(() => {
      hookApi.onSelect({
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

    // Relaxing `disabled` and editing `to` revalidates retained `from`
    rerender(
      <RangeDatepickerHookHarness
        locale="nb"
        disabled={[]}
        defaultSelected={{
          from: new Date(2024, 4, 15),
          to: new Date(2024, 4, 20),
        }}
        onValidate={onValidate}
        onHookReady={(api) => {
          hookApi = api;
        }}
      />,
    );

    const toInput = screen.getByLabelText("to");
    fireEvent.change(toInput, { target: { value: "22.05.2024" } });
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
