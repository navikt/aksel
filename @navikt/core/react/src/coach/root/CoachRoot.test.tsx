import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { CoachStepItem } from "../Coach.types";
import { missingTriggersWarning } from "../helpers/warnings";
import { Coach } from "../index";
import { CoachContextProvider } from "./CoachRoot.context";

vi.mock("../../utils/helpers/consoleWarning", () => ({
  consoleWarning: vi.fn(),
}));

function createContext(
  overrides: Partial<React.ComponentProps<typeof CoachContextProvider>> = {},
) {
  return {
    showTour: true,
    onClose: vi.fn(),
    currentStep: { id: "first", type: "dialog" as const },
    currentStepIndex: 0,
    totalSteps: 3,
    currentStepSize: "medium" as const,
    goToNextStep: vi.fn(),
    goToPreviousStep: vi.fn(),
    setTitleId: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Coach anchor warnings", () => {
  test("warns when an active anchor step has no mounted anchor", () => {
    render(
      <Coach
        type="anchor"
        id="missing-anchor"
        anchorRef={React.createRef<HTMLButtonElement>()}
        showTour
      />,
    );

    expect(consoleWarning).toHaveBeenCalledWith(
      'Coach step "missing-anchor" cannot find its anchor. Attach anchorRef to a mounted element before showing this step.',
    );
  });

  test("does not warn about a missing anchor while the tour is hidden", () => {
    render(
      <Coach
        type="anchor"
        anchorRef={React.createRef<HTMLButtonElement>()}
        showTour={false}
      />,
    );

    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test.each(["before", "after"] as const)(
    "renders anchor step when Coach is mounted %s its anchor",
    async (position) => {
      const anchorRef = React.createRef<HTMLButtonElement>();
      const coach = (
        <Coach type="anchor" anchorRef={anchorRef} title="Anchored" showTour />
      );
      const anchor = (
        <button ref={anchorRef} type="button">
          Target
        </button>
      );

      render(
        <>
          {position === "before" ? coach : anchor}
          {position === "before" ? anchor : coach}
        </>,
      );

      expect(
        await screen.findByRole("dialog", { name: "Anchored" }),
      ).toBeInTheDocument();
    },
  );
});

describe("Coach invalid steps", () => {
  test.each([false, true])(
    "does not render empty steps when showTour is %s",
    (showTour) => {
      const renderStep = vi.fn(({ id }: { id: string }) => id.toUpperCase());
      render(<Coach steps={[]} showTour={showTour} renderStep={renderStep} />);
      expect(renderStep).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(consoleWarning).toHaveBeenCalledWith(
        expect.stringContaining("cannot find a step at index 0 in 0 steps"),
      );
    },
  );

  test.each([-1, 2, 0.5, NaN])(
    "warns for invalid controlled index %s",
    (currentStep) => {
      const renderStep = vi.fn();
      render(
        <Coach
          steps={[{ id: "first", type: "dialog" }]}
          currentStep={currentStep}
          renderStep={renderStep}
        />,
      );
      expect(renderStep).not.toHaveBeenCalled();
      expect(consoleWarning).toHaveBeenCalledWith(
        expect.stringContaining(`index ${currentStep}`),
      );
    },
  );

  test("does not call the renderer after steps shrink, and recovers when the step exists again", () => {
    const steps: CoachStepItem[] = [
      { id: "first", type: "dialog" },
      { id: "second", type: "dialog" },
    ];
    const renderStep = vi.fn(({ id }: { id: string }) => id.toUpperCase());
    const { rerender } = render(
      <Coach steps={steps} defaultStep={1} renderStep={renderStep} showTour />,
    );
    expect(renderStep).toHaveBeenCalledWith(
      expect.objectContaining({ id: "second" }),
      expect.anything(),
    );
    renderStep.mockClear();

    rerender(
      <Coach
        steps={steps.slice(0, 1)}
        defaultStep={1}
        renderStep={renderStep}
        showTour
      />,
    );
    expect(renderStep).not.toHaveBeenCalled();
    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("index 1 in 1 steps"),
    );

    rerender(
      <Coach steps={steps} defaultStep={1} renderStep={renderStep} showTour />,
    );
    expect(renderStep).toHaveBeenCalledWith(
      expect.objectContaining({ id: "second" }),
      expect.anything(),
    );
  });
});

describe("Coach.Trigger", () => {
  test("opens the tour while preserving its anchor click handler", async () => {
    const user = userEvent.setup();
    const openTour = vi.fn();
    const onClick = vi.fn();
    const onAnchorClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();

    render(
      <CoachContextProvider {...createContext({ openTour, showTour: false })}>
        <Coach.Trigger ref={ref} onClick={onClick} aria-label="Show help">
          <button type="button" onClick={onAnchorClick}>
            Target
          </button>
        </Coach.Trigger>
      </CoachContextProvider>,
    );

    const target = screen.getByRole("button", { name: "Show help" });
    expect(ref.current).toBe(target);
    expect(ref.current).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(target);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(openTour).toHaveBeenCalledTimes(1);
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
  });

  test("allows the consumer to cancel opening", async () => {
    const user = userEvent.setup();
    const openTour = vi.fn();
    render(
      <CoachContextProvider {...createContext({ openTour, showTour: false })}>
        <Coach.Trigger
          aria-label="Show help"
          onClick={(event) => event.preventDefault()}
        >
          <button type="button">Target</button>
        </Coach.Trigger>
      </CoachContextProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Show help" }));
    expect(openTour).not.toHaveBeenCalled();
  });
});

describe("Coach.Beacon", () => {
  test("opens the tour independently of its anchor", async () => {
    const user = userEvent.setup();
    const openTour = vi.fn();
    const onClick = vi.fn();
    const onAnchorClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();

    render(
      <CoachContextProvider {...createContext({ openTour, showTour: false })}>
        <Coach.Beacon ref={ref} onClick={onClick} aria-label="Show help">
          <button type="button" onClick={onAnchorClick}>
            Target
          </button>
        </Coach.Beacon>
      </CoachContextProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Target" }));
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    expect(openTour).not.toHaveBeenCalled();

    const beacon = screen.getByRole("button", { name: "Show help" });
    expect(ref.current).toBe(beacon);
    expect(beacon).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(beacon);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(openTour).toHaveBeenCalledTimes(1);
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
  });

  test("hides disabled beacons without hiding their anchor", () => {
    const { rerender } = render(
      <CoachContextProvider {...createContext()}>
        <Coach.Beacon aria-label="Show help">
          <button type="button">Target</button>
        </Coach.Beacon>
        <Coach.Beacon aria-label="Start tour" />
      </CoachContextProvider>,
    );
    const target = screen.getByRole("button", { name: "Target" });
    expect(target).toBeVisible();
    expect(screen.getByRole("button", { name: "Show help" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Start tour" })).toBeVisible();

    rerender(
      <CoachContextProvider {...createContext()}>
        <Coach.Beacon disabled aria-label="Show help">
          <button type="button">Target</button>
        </Coach.Beacon>
        <Coach.Beacon disabled aria-label="Start tour" />
      </CoachContextProvider>,
    );
    expect(screen.queryByRole("button", { name: "Show help" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Start tour" })).toBeNull();
    expect(screen.getByRole("button", { name: "Target" })).toBeVisible();
  });
});

describe.each([
  {
    name: "NextTrigger",
    Trigger: Coach.NextTrigger,
    action: "goToNextStep" as const,
  },
  {
    name: "PreviousTrigger",
    Trigger: Coach.PreviousTrigger,
    action: "goToPreviousStep" as const,
  },
  {
    name: "CloseTrigger",
    Trigger: Coach.CloseTrigger,
    action: "onClose" as const,
  },
])("Coach.$name", ({ Trigger, action }) => {
  test("composes handlers and forwards both refs to the child button", async () => {
    const user = userEvent.setup();
    const context = createContext();
    const onTriggerClick = vi.fn();
    const onChildClick = vi.fn();
    const triggerRef = React.createRef<HTMLButtonElement>();
    const childRef = React.createRef<HTMLButtonElement>();

    render(
      <CoachContextProvider {...context}>
        <Trigger ref={triggerRef} onClick={onTriggerClick}>
          <button type="button" ref={childRef} onClick={onChildClick}>
            Action
          </button>
        </Trigger>
      </CoachContextProvider>,
    );

    const button = screen.getByRole("button", { name: "Action" });
    expect(triggerRef.current).toBe(button);
    expect(childRef.current).toBe(button);
    expect(button).toHaveAttribute("type", "button");

    await user.click(button);

    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(onChildClick).toHaveBeenCalledTimes(1);
    expect(context[action]).toHaveBeenCalledTimes(1);
  });

  test.each(["trigger", "child"])(
    "allows the %s click handler to cancel the action",
    async (source) => {
      const user = userEvent.setup();
      const context = createContext();
      const preventDefault = (event: React.MouseEvent<HTMLButtonElement>) =>
        event.preventDefault();

      render(
        <CoachContextProvider {...context}>
          <Trigger onClick={source === "trigger" ? preventDefault : undefined}>
            <button
              type="button"
              onClick={source === "child" ? preventDefault : undefined}
            >
              Action
            </button>
          </Trigger>
        </CoachContextProvider>,
      );

      await user.click(screen.getByRole("button", { name: "Action" }));

      expect(context[action]).not.toHaveBeenCalled();
    },
  );
});

describe("Coach.Title", () => {
  test.each([undefined, "custom-title"])(
    "registers its title id (%s) and clears it on unmount",
    (id) => {
      const context = createContext();
      const titleRef = React.createRef<HTMLHeadingElement>();
      const { unmount } = render(
        <CoachContextProvider {...context}>
          <Coach.Title id={id} ref={titleRef}>
            Welcome
          </Coach.Title>
        </CoachContextProvider>,
      );

      const title = screen.getByRole("heading", { name: "Welcome", level: 1 });
      expect(title.id).not.toBe("");
      const expectedId = id ?? title.id;
      expect(title).toHaveAttribute("id", expectedId);
      expect(titleRef.current).toBe(title);
      expect(context.setTitleId).toHaveBeenLastCalledWith(title.id);

      unmount();

      const clearTitleId = vi.mocked(context.setTitleId).mock.lastCall?.[0];
      expect(clearTitleId).toBeTypeOf("function");
      if (typeof clearTitleId !== "function") return;
      expect(clearTitleId(title.id)).toBeUndefined();
      // Keeps an id registered by another title after this one.
      expect(clearTitleId("other-title")).toBe("other-title");
    },
  );
});

describe("Coach.Progress", () => {
  test("uses one-based numbering and supports custom translations", () => {
    const context = createContext({ currentStepIndex: 1 });
    render(
      <CoachContextProvider {...context}>
        <Coach.Progress
          translations={{ currentStep: "Step {current}/{total}" }}
        />
      </CoachContextProvider>,
    );

    expect(screen.getByText("Step 2/3")).toBeInTheDocument();
  });

  test.each([0, 1])("hides progress for %s steps", (totalSteps) => {
    const context = createContext({ totalSteps });
    render(
      <CoachContextProvider {...context}>
        <Coach.Progress
          translations={{ currentStep: "Step {current}/{total}" }}
        />
      </CoachContextProvider>,
    );

    expect(screen.queryByText(/^Step /)).not.toBeInTheDocument();
  });
});

describe("missingTriggersWarning", () => {
  function createPopup({
    id = "current",
    next = false,
    previous = false,
    close = false,
    topClose = false,
  } = {}) {
    render(
      <div role="dialog" data-coach-step-id={id}>
        {next && (
          <button type="button" data-coach-next-trigger>
            Next
          </button>
        )}
        {previous && (
          <button type="button" data-coach-previous-trigger>
            Previous
          </button>
        )}
        {close && (
          <button type="button" data-coach-close-trigger>
            Close
          </button>
        )}
        {topClose && (
          <button
            type="button"
            data-coach-close-trigger
            data-coach-top-close-trigger
          >
            Dismiss
          </button>
        )}
      </div>,
    );
    return screen.getByRole("dialog");
  }

  const step: CoachStepItem = { id: "current", type: "dialog" };

  test.each([
    { index: 0, total: 3, triggers: ["NextTrigger"] },
    { index: 1, total: 3, triggers: ["NextTrigger", "PreviousTrigger"] },
    { index: 2, total: 3, triggers: ["PreviousTrigger", "CloseTrigger"] },
    { index: 0, total: 1, triggers: ["CloseTrigger"] },
  ])(
    "requires $triggers on step $index of $total",
    ({ index, total, triggers }) => {
      missingTriggersWarning(index, total, step, createPopup());

      expect(consoleWarning).toHaveBeenCalledTimes(triggers.length);
      for (const trigger of triggers) {
        expect(consoleWarning).toHaveBeenCalledWith(
          expect.stringContaining(`<Coach.${trigger}>`),
        );
      }
    },
  );

  test.each([
    { index: 0, total: 3, next: true },
    { index: 1, total: 3, next: true, previous: true },
    { index: 2, total: 3, previous: true, close: true },
    { index: 2, total: 3, previous: true, next: true },
    { index: 0, total: 1, close: true },
    { index: 0, total: 1, next: true },
  ])("accepts valid triggers on step $index of $total", (configuration) => {
    missingTriggersWarning(
      configuration.index,
      configuration.total,
      step,
      createPopup(configuration),
    );

    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test("does not count the top close button as the final action", () => {
    missingTriggersWarning(0, 1, step, createPopup({ topClose: true }));

    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("<Coach.CloseTrigger>"),
    );
  });

  test("ignores a previous step's popup during transitions", () => {
    missingTriggersWarning(1, 3, step, createPopup({ id: "previous" }));

    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test("ignores unmounted and not-yet-mounted popups", () => {
    const { unmount } = render(
      <div role="dialog" data-coach-step-id={step.id} />,
    );
    const popup = screen.getByRole("dialog");
    unmount();

    missingTriggersWarning(0, 3, step, popup);
    missingTriggersWarning(0, 3, step, null);

    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test("does not count triggers outside the current popup", () => {
    const popup = createPopup();
    render(
      <button type="button" data-coach-next-trigger>
        Unrelated next
      </button>,
    );

    missingTriggersWarning(0, 3, step, popup);

    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("<Coach.NextTrigger>"),
    );
  });
});
