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
    currentStep: { id: "first", type: "dialog" as const, title: "First" },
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
  test("does not evaluate a missing anchor getter until its step is active", () => {
    const getAnchor = vi.fn(() => null);
    const steps: CoachStepItem[] = [
      {
        id: "missing-anchor",
        type: "anchor",
        anchorEl: getAnchor,
        title: "Missing anchor",
      },
    ];
    const { rerender } = render(<Coach steps={steps} activeStep={null} />);
    expect(getAnchor).not.toHaveBeenCalled();
    expect(consoleWarning).not.toHaveBeenCalled();

    rerender(<Coach steps={steps} activeStep={0} />);
    expect(getAnchor).toHaveBeenCalled();
    expect(consoleWarning).toHaveBeenCalledWith(
      'Coach step "missing-anchor" cannot find its anchor. Pass a mounted element as anchorEl before showing this step.',
    );
  });

  test("warns about a missing anchor only when the step is active", () => {
    const steps: CoachStepItem[] = [
      {
        id: "missing-anchor",
        type: "anchor",
        anchorEl: null,
        title: "Missing anchor",
      },
    ];
    const { rerender } = render(<Coach steps={steps} activeStep={null} />);
    expect(consoleWarning).not.toHaveBeenCalled();

    rerender(<Coach steps={steps} activeStep={0} />);
    expect(consoleWarning).toHaveBeenCalledWith(
      'Coach step "missing-anchor" cannot find its anchor. Pass a mounted element as anchorEl before showing this step.',
    );
  });

  test.each(["before", "after"] as const)(
    "renders anchor step when Coach is mounted %s its anchor",
    async (position) => {
      function Harness() {
        const [anchorEl, setAnchorEl] =
          React.useState<HTMLButtonElement | null>(null);
        const coach = (
          <Coach
            activeStep={0}
            steps={[
              { id: "target", type: "anchor", anchorEl, title: "Anchored" },
            ]}
          />
        );
        const anchor = (
          <button ref={setAnchorEl} type="button">
            Target
          </button>
        );

        return (
          <>
            {position === "before" ? coach : anchor}
            {position === "before" ? anchor : coach}
          </>
        );
      }

      render(<Harness />);

      expect(
        await screen.findByRole("dialog", { name: "Anchored" }),
      ).toHaveAttribute("data-side");
      expect(consoleWarning).not.toHaveBeenCalled();
    },
  );

  test.each(["before", "after"] as const)(
    "resolves an anchor getter when Coach is mounted %s its target",
    async (position) => {
      const targetRef = React.createRef<HTMLButtonElement>();
      const getAnchor = vi.fn(() => targetRef.current);

      function Harness() {
        const coach = (
          <Coach
            activeStep={0}
            steps={[
              {
                id: "target",
                type: "anchor",
                anchorEl: getAnchor,
                title: "Anchored",
              },
            ]}
          />
        );
        const target = (
          <button ref={targetRef} type="button">
            Target
          </button>
        );

        return (
          <>
            {position === "before" ? coach : target}
            {position === "before" ? target : coach}
          </>
        );
      }

      render(<Harness />);

      expect(
        await screen.findByRole("dialog", { name: "Anchored" }),
      ).toHaveAttribute("data-side");
      expect(getAnchor).toHaveBeenCalled();
      expect(consoleWarning).not.toHaveBeenCalled();
    },
  );

  test("updates the anchor when only anchorEl changes on a single-step Coach", async () => {
    const firstRef = React.createRef<HTMLButtonElement>();
    const secondRef = React.createRef<HTMLButtonElement>();

    const withAnchor = (anchorEl: HTMLButtonElement | null) => (
      <>
        <button ref={firstRef} type="button">
          First
        </button>
        <button ref={secondRef} type="button">
          Second
        </button>
        <Coach
          activeStep={0}
          steps={[
            { id: "target", type: "anchor", anchorEl, title: "Anchored" },
          ]}
        />
      </>
    );
    const { rerender } = render(withAnchor(null));

    const fallbackDialog = await screen.findByRole("dialog", {
      name: "Anchored",
    });
    expect(fallbackDialog).not.toHaveAttribute("data-side");

    const firstScrollIntoView = vi.fn();
    const secondScrollIntoView = vi.fn();
    if (firstRef.current) {
      firstRef.current.scrollIntoView = firstScrollIntoView;
    }
    if (secondRef.current) {
      secondRef.current.scrollIntoView = secondScrollIntoView;
    }

    rerender(withAnchor(firstRef.current));

    const firstAnchored = await screen.findByRole("dialog", {
      name: "Anchored",
    });
    expect(firstAnchored).toHaveAttribute("data-side");
    expect(firstScrollIntoView).toHaveBeenCalledTimes(1);
    expect(secondScrollIntoView).not.toHaveBeenCalled();

    rerender(withAnchor(secondRef.current));

    expect(secondScrollIntoView).toHaveBeenCalledTimes(1);
  });

  test("re-evaluates a getter when it changes, not on unrelated Coach rerenders", async () => {
    const firstRef = React.createRef<HTMLButtonElement>();
    const secondRef = React.createRef<HTMLButtonElement>();
    const firstScrollIntoView = vi.fn();
    const secondScrollIntoView = vi.fn();
    const getterCalls = vi.fn();

    function Harness({ target }: { target: "first" | "second" | null }) {
      const getAnchor = React.useCallback(() => {
        getterCalls();
        if (target === "first") {
          return firstRef.current;
        }
        return target === "second" ? secondRef.current : null;
      }, [target]);

      return (
        <>
          <button ref={firstRef} type="button">
            First
          </button>
          <button ref={secondRef} type="button">
            Second
          </button>
          <Coach
            activeStep={0}
            steps={[
              {
                id: "target",
                type: "anchor",
                anchorEl: getAnchor,
                title: "Anchored",
              },
            ]}
          />
        </>
      );
    }

    const { rerender } = render(<Harness target={null} />);
    if (firstRef.current) {
      firstRef.current.scrollIntoView = firstScrollIntoView;
    }
    if (secondRef.current) {
      secondRef.current.scrollIntoView = secondScrollIntoView;
    }
    expect(
      await screen.findByRole("dialog", { name: "Anchored" }),
    ).not.toHaveAttribute("data-side");

    rerender(<Harness target="first" />);
    expect(
      await screen.findByRole("dialog", { name: "Anchored" }),
    ).toHaveAttribute("data-side");
    expect(firstScrollIntoView).toHaveBeenCalledTimes(1);
    expect(secondScrollIntoView).not.toHaveBeenCalled();

    const callsAfterResolution = getterCalls.mock.calls.length;
    rerender(<Harness target="first" />);
    expect(getterCalls).toHaveBeenCalledTimes(callsAfterResolution);

    rerender(<Harness target="second" />);
    expect(secondScrollIntoView).toHaveBeenCalledTimes(1);

    rerender(<Harness target={null} />);
    expect(
      await screen.findByRole("dialog", { name: "Anchored" }),
    ).not.toHaveAttribute("data-side");
  });

  test("keeps the active popup mounted when an inline getter resolves to the same anchor", async () => {
    const targetRef = React.createRef<HTMLButtonElement>();

    function Harness({ description }: { description: string }) {
      return (
        <>
          <button ref={targetRef} type="button">
            Target
          </button>
          <Coach
            activeStep={0}
            steps={[
              {
                id: "target",
                type: "anchor",
                anchorEl: () => targetRef.current,
                title: "Anchored",
                description,
              },
            ]}
          />
        </>
      );
    }

    const { rerender } = render(<Harness description="Before" />);
    const popup = await screen.findByRole("dialog", { name: "Anchored" });
    expect(popup).toHaveAttribute("data-side");

    rerender(<Harness description="After" />);
    expect(screen.getByRole("dialog", { name: "Anchored" })).toBe(popup);
    expect(popup).toHaveTextContent("After");
  });

  test("scrolls again when consecutive steps resolve to the same getter anchor", () => {
    const scrollIntoView = vi.fn();
    const anchorRef: { current: HTMLButtonElement | null } = {
      current: null,
    };
    const getAnchor = vi.fn(() => anchorRef.current);

    const renderCoach = (activeStep: number) => (
      <>
        <button
          ref={(element) => {
            if (element) {
              element.scrollIntoView = scrollIntoView;
            }
            anchorRef.current = element;
          }}
          type="button"
        >
          Target
        </button>
        <Coach
          activeStep={activeStep}
          steps={[
            {
              id: "first",
              type: "anchor",
              anchorEl: getAnchor,
              title: "First",
            },
            {
              id: "second",
              type: "anchor",
              anchorEl: getAnchor,
              title: "Second",
            },
          ]}
        />
      </>
    );

    const { rerender } = render(renderCoach(0));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    rerender(renderCoach(1));
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });
});

describe("Coach invalid steps", () => {
  test("evaluates only the active step's content while open", () => {
    const firstContent = vi.fn(() => "First");
    const secondContent = vi.fn(() => "Second");
    const steps: CoachStepItem[] = [
      { id: "first", type: "dialog", content: firstContent },
      { id: "second", type: "dialog", content: secondContent },
    ];
    const { rerender } = render(<Coach steps={steps} activeStep={null} />);

    expect(firstContent).not.toHaveBeenCalled();
    expect(secondContent).not.toHaveBeenCalled();

    rerender(<Coach steps={steps} activeStep={0} />);
    expect(firstContent).toHaveBeenCalledWith({
      index: 0,
      totalSteps: 2,
      isFirst: true,
      isLast: false,
    });
    expect(secondContent).not.toHaveBeenCalled();

    firstContent.mockClear();
    rerender(<Coach steps={steps} activeStep={1} />);
    expect(firstContent).not.toHaveBeenCalled();
    expect(secondContent).toHaveBeenCalledWith({
      index: 1,
      totalSteps: 2,
      isFirst: false,
      isLast: true,
    });
  });

  test("warns for empty steps only when an active step is requested", () => {
    const { rerender } = render(<Coach steps={[]} activeStep={null} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(consoleWarning).not.toHaveBeenCalled();

    rerender(<Coach steps={[]} activeStep={0} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("cannot find a step at index 0 in 0 steps"),
    );
  });

  test.each([-1, 2, 0.5, NaN])(
    "warns for invalid controlled index %s",
    (step) => {
      const content = vi.fn(() => "Custom content");
      render(
        <Coach
          steps={[{ id: "first", type: "dialog", content }]}
          activeStep={step}
        />,
      );
      expect(content).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(consoleWarning).toHaveBeenCalledWith(
        expect.stringContaining(`index ${step}`),
      );
    },
  );

  test("does not call content after steps shrink, and recovers when the step exists again", () => {
    const content = vi.fn(() => "SECOND");
    const steps: CoachStepItem[] = [
      { id: "first", type: "dialog", title: "First" },
      { id: "second", type: "dialog", content },
    ];
    const { rerender } = render(<Coach steps={steps} defaultActiveStep={1} />);
    expect(content).toHaveBeenCalledWith({
      index: 1,
      totalSteps: 2,
      isFirst: false,
      isLast: true,
    });
    content.mockClear();

    rerender(<Coach steps={steps.slice(0, 1)} defaultActiveStep={1} />);
    expect(content).not.toHaveBeenCalled();
    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("index 1 in 1 steps"),
    );

    rerender(<Coach steps={steps} defaultActiveStep={1} />);
    expect(content).toHaveBeenCalledWith({
      index: 1,
      totalSteps: 2,
      isFirst: false,
      isLast: true,
    });
  });
});

describe("Coach.Beacon", () => {
  test("forwards ref, toggles hidden state, and opens the tour with focus targets", async () => {
    const user = userEvent.setup();
    const openTour = vi.fn();
    const onClick = vi.fn();
    const onAnchorClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();

    function Harness({ showTour }: { showTour: boolean }) {
      const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
        null,
      );
      return (
        <CoachContextProvider {...createContext({ openTour, showTour })}>
          <button ref={setAnchorEl} type="button" onClick={onAnchorClick}>
            Target
          </button>
          <Coach.Beacon
            ref={ref}
            anchorEl={anchorEl}
            onClick={onClick}
            aria-label="Show help"
          />
          <Coach.Beacon anchorEl={null} aria-label="Missing" />
        </CoachContextProvider>
      );
    }

    const { rerender } = render(<Harness showTour={false} />);

    // jsdom cannot position floating elements, so anchored beacons stay visibility: hidden.
    const beacon = screen.getByLabelText("Show help");
    const anchor = screen.getByRole("button", { name: "Target" });
    expect(ref.current).toBe(beacon);
    expect(beacon).not.toHaveAttribute("hidden");
    expect(screen.getByLabelText("Missing")).toHaveAttribute("hidden");

    await user.click(beacon);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onAnchorClick).not.toHaveBeenCalled();
    expect(openTour).toHaveBeenCalledWith({
      element: beacon,
      anchorElRef: expect.objectContaining({ current: anchor }),
    });

    rerender(<Harness showTour />);
    expect(beacon).toHaveAttribute("hidden");
  });

  test.each(["before", "after"] as const)(
    "resolves getter anchors when the target is rendered %s the beacon",
    async (position) => {
      const user = userEvent.setup();
      const openTour = vi.fn();
      const targetRef = React.createRef<HTMLButtonElement>();
      const getterCalls = vi.fn();

      function Harness({ showTarget }: { showTarget: boolean }) {
        const getAnchor = React.useCallback(() => {
          getterCalls();
          return showTarget ? targetRef.current : null;
        }, [showTarget]);
        const target = showTarget && (
          <button ref={targetRef} type="button">
            Target
          </button>
        );
        const beacon = (
          <Coach.Beacon anchorEl={getAnchor} aria-label="Show help" />
        );

        return (
          <CoachContextProvider
            {...createContext({ openTour, showTour: false })}
          >
            {position === "before" ? target : beacon}
            {position === "before" ? beacon : target}
          </CoachContextProvider>
        );
      }

      const { rerender } = render(<Harness showTarget />);
      const beacon = screen.getByLabelText("Show help");
      expect(beacon).not.toHaveAttribute("hidden");

      const callsAfterMount = getterCalls.mock.calls.length;
      rerender(<Harness showTarget />);
      expect(getterCalls).toHaveBeenCalledTimes(callsAfterMount);

      await user.click(beacon);
      expect(openTour).toHaveBeenCalledWith({
        element: beacon,
        anchorElRef: expect.objectContaining({ current: targetRef.current }),
      });

      rerender(<Harness showTarget={false} />);
      expect(beacon).toHaveAttribute("hidden");
    },
  );

  test("does not steal return focus when a controlled start request from Beacon is rejected", async () => {
    const user = userEvent.setup();

    function ControlledCoach() {
      const [activeStep, setActiveStep] = React.useState<number | null>(null);
      const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
        null,
      );

      return (
        <Coach
          activeStep={activeStep}
          onActiveStepChange={(nextStep) => {
            if (nextStep !== 0) {
              setActiveStep(nextStep);
            }
          }}
          steps={[{ id: "welcome", type: "dialog", title: "Welcome" }]}
        >
          <button ref={setAnchorEl} type="button">
            Target
          </button>
          <Coach.Beacon anchorEl={anchorEl} aria-label="Show help" />
          <button type="button" onClick={() => setActiveStep(0)}>
            Start tour
          </button>
        </Coach>
      );
    }

    render(<ControlledCoach />);

    // Beacon click is rejected by onActiveStepChange.
    await user.click(screen.getByLabelText("Show help"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Opening from a separate launcher should restore focus to that launcher on close.
    const launcher = screen.getByRole("button", { name: "Start tour" });
    await user.click(launcher);
    expect(
      await screen.findByRole("dialog", { name: "Welcome" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await vi.waitFor(() => {
      expect(launcher).toHaveFocus();
    });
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
    id = "id:current",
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

  const step: CoachStepItem = {
    id: "current",
    type: "dialog",
    title: "Current",
  };

  test.each([
    { index: 0, total: 3, triggers: ["NextTrigger"] },
    { index: 1, total: 3, triggers: ["NextTrigger", "PreviousTrigger"] },
    { index: 2, total: 3, triggers: ["PreviousTrigger", "CloseTrigger"] },
    { index: 0, total: 1, triggers: ["CloseTrigger"] },
  ])(
    "requires $triggers on step $index of $total",
    ({ index, total, triggers }) => {
      missingTriggersWarning(index, total, step, createPopup(), "id:current");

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
      "id:current",
    );

    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test("ignores top-bar close buttons and triggers outside the current popup", () => {
    render(
      <button type="button" data-coach-next-trigger>
        Unrelated next
      </button>,
    );
    missingTriggersWarning(
      0,
      1,
      step,
      createPopup({ topClose: true }),
      "id:current",
    );

    expect(consoleWarning).toHaveBeenCalledWith(
      expect.stringContaining("<Coach.CloseTrigger>"),
    );
  });

  test("ignores null, unmounted, and previous-step popups", () => {
    const { unmount } = render(
      <div role="dialog" data-coach-step-id="id:current" />,
    );
    const detached = screen.getByRole("dialog");
    unmount();

    missingTriggersWarning(0, 3, step, null, "id:current");
    missingTriggersWarning(0, 3, step, detached, "id:current");
    missingTriggersWarning(
      1,
      3,
      step,
      createPopup({ id: "id:previous" }),
      "id:current",
    );

    expect(consoleWarning).not.toHaveBeenCalled();
  });
});
