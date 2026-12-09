import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import {
  focusInitialStepTrigger,
  getStepTriggers,
  handleStepArrowKeyDown,
} from "./focus";

function createPopup(
  stepId = "step-1",
  {
    next = false,
    secondNext = false,
    previous = false,
    close = false,
    nextDisabled = false,
    onNext,
    onPrevious,
  }: {
    next?: boolean;
    secondNext?: boolean;
    previous?: boolean;
    close?: boolean;
    nextDisabled?: boolean;
    onNext?: () => void;
    onPrevious?: () => void;
  } = {},
) {
  render(
    <div role="dialog" data-coach-step-id={stepId}>
      {close && (
        <button type="button" data-coach-close-trigger>
          Close
        </button>
      )}
      {previous && (
        <button type="button" data-coach-previous-trigger onClick={onPrevious}>
          Previous
        </button>
      )}
      {next && (
        <button
          type="button"
          data-coach-next-trigger
          disabled={nextDisabled}
          onClick={onNext}
        >
          Next
        </button>
      )}
      {secondNext && (
        <button type="button" data-coach-next-trigger onClick={onNext}>
          Second next
        </button>
      )}
    </div>,
  );
  return screen.getByRole("dialog");
}

function createKeyEvent(
  key: string,
  overrides: Partial<React.KeyboardEvent<HTMLElement>> & {
    isComposing?: boolean;
  } = {},
) {
  const { isComposing = false, ...rest } = overrides;
  const event = {
    key,
    defaultPrevented: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    target: document.body,
    nativeEvent: { isComposing },
    preventDefault: vi.fn(() => {
      event.defaultPrevented = true;
    }),
    ...rest,
  };
  return event as unknown as React.KeyboardEvent<HTMLElement>;
}

describe("getStepTriggers", () => {
  test("returns nulls when popup is missing or belongs to another step", () => {
    const popup = createPopup("other-step", {
      next: true,
      previous: true,
      close: true,
    });

    expect(getStepTriggers(null, "step-1")).toEqual({
      nextTrigger: null,
      previousTrigger: null,
      closeTrigger: null,
    });
    expect(getStepTriggers(popup, "step-1")).toEqual({
      nextTrigger: null,
      previousTrigger: null,
      closeTrigger: null,
    });
  });

  test("returns the last matching trigger of each kind", () => {
    const popup = createPopup("step-1", {
      next: true,
      secondNext: true,
      previous: true,
      close: true,
    });

    const triggers = getStepTriggers(popup, "step-1");
    expect(triggers.nextTrigger).toBe(
      screen.getByRole("button", { name: "Second next" }),
    );
    expect(triggers.previousTrigger).toBe(
      screen.getByRole("button", { name: "Previous" }),
    );
    expect(triggers.closeTrigger).toBe(
      screen.getByRole("button", { name: "Close" }),
    );
  });
});

describe("focusInitialStepTrigger", () => {
  test("focuses next trigger first and returns undefined when focus lands inside popup", () => {
    const popup = createPopup("step-1", { next: true, close: true });

    expect(focusInitialStepTrigger(popup, "step-1")).toBeUndefined();
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });

  test("falls back to close trigger when no next trigger exists", () => {
    const popup = createPopup("step-1", { close: true });

    expect(focusInitialStepTrigger(popup, "step-1")).toBeUndefined();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  test("returns null when the selected trigger cannot receive focus", () => {
    const popup = createPopup("step-1", { next: true, nextDisabled: true });

    expect(focusInitialStepTrigger(popup, "step-1")).toBeNull();
  });
});

describe("handleStepArrowKeyDown", () => {
  test("clicks next/previous triggers only within step bounds", () => {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    const popup = createPopup("step-1", {
      next: true,
      previous: true,
      onNext,
      onPrevious,
    });

    const rightAtMiddle = createKeyEvent("ArrowRight", { target: popup });
    handleStepArrowKeyDown(rightAtMiddle, {
      popup,
      stepId: "step-1",
      stepIndex: 1,
      totalSteps: 3,
    });
    expect(rightAtMiddle.preventDefault).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);

    const rightAtLast = createKeyEvent("ArrowRight", { target: popup });
    handleStepArrowKeyDown(rightAtLast, {
      popup,
      stepId: "step-1",
      stepIndex: 2,
      totalSteps: 3,
    });
    expect(rightAtLast.preventDefault).not.toHaveBeenCalled();
    expect(onNext).toHaveBeenCalledTimes(1);

    const leftAtMiddle = createKeyEvent("ArrowLeft", { target: popup });
    handleStepArrowKeyDown(leftAtMiddle, {
      popup,
      stepId: "step-1",
      stepIndex: 1,
      totalSteps: 3,
    });
    expect(leftAtMiddle.preventDefault).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);

    const leftAtFirst = createKeyEvent("ArrowLeft", { target: popup });
    handleStepArrowKeyDown(leftAtFirst, {
      popup,
      stepId: "step-1",
      stepIndex: 0,
      totalSteps: 3,
    });
    expect(leftAtFirst.preventDefault).not.toHaveBeenCalled();
    expect(onPrevious).toHaveBeenCalledTimes(1);
  });

  test("ignores modifier keys, IME composition, editable targets, and targets outside the popup", () => {
    const onNext = vi.fn();
    const popup = createPopup("step-1", { next: true, onNext });
    const input = document.createElement("input");
    popup.appendChild(input);

    // Simulates an event bubbling through React from a portaled nested dialog outside the popup DOM.
    const nestedPortalButton = document.createElement("button");
    document.body.appendChild(nestedPortalButton);

    for (const event of [
      createKeyEvent("ArrowRight", { target: popup, shiftKey: true }),
      createKeyEvent("ArrowRight", { target: popup, ctrlKey: true }),
      createKeyEvent("ArrowRight", { target: popup, altKey: true }),
      createKeyEvent("ArrowRight", { target: popup, metaKey: true }),
      createKeyEvent("ArrowRight", { target: popup, isComposing: true }),
      createKeyEvent("ArrowRight", { target: popup, defaultPrevented: true }),
      createKeyEvent("ArrowRight", { target: input }),
      createKeyEvent("ArrowRight", { target: nestedPortalButton }),
    ]) {
      handleStepArrowKeyDown(event, {
        popup,
        stepId: "step-1",
        stepIndex: 0,
        totalSteps: 2,
      });
    }

    nestedPortalButton.remove();
    expect(onNext).not.toHaveBeenCalled();
  });
});
