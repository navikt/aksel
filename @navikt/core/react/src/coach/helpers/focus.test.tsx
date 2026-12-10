import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test } from "vitest";
import { focusInitialStepTrigger, getStepTriggers } from "./focus";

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
