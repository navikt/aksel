import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, expectTypeOf, test, vi } from "vitest";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import type { CoachStepBase, CoachStepItem } from "../Coach.types";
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
  test("warns when an active anchor step has no mounted anchor", () => {
    render(
      <Coach
        steps={[
          {
            id: "missing-anchor",
            type: "anchor",
            anchorEl: null,
            title: "Missing anchor",
          },
        ]}
        activeStep={0}
      />,
    );

    expect(consoleWarning).toHaveBeenCalledWith(
      'Coach step "missing-anchor" cannot find its anchor. Pass a mounted element as anchorEl before showing this step.',
    );
  });

  test("does not warn about a missing anchor while the tour is hidden", () => {
    render(
      <Coach
        steps={[
          {
            id: "missing-anchor",
            type: "anchor",
            anchorEl: null,
            title: "Missing anchor",
          },
        ]}
        activeStep={null}
      />,
    );

    expect(consoleWarning).not.toHaveBeenCalled();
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
});

describe("Coach invalid steps", () => {
  test("requires a title when content can fall back to the default layout", () => {
    expectTypeOf<{ id: string }>().not.toMatchTypeOf<CoachStepBase>();
    expectTypeOf<{
      id: string;
      content: false;
    }>().not.toMatchTypeOf<CoachStepBase>();
    expectTypeOf<{
      id: string;
      content: () => string | null;
    }>().not.toMatchTypeOf<CoachStepBase>();
  });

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

  test("does not warn for empty steps while closed", () => {
    render(<Coach steps={[]} activeStep={null} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(consoleWarning).not.toHaveBeenCalled();
  });

  test("warns when an active step is requested with an empty steps array", () => {
    render(<Coach steps={[]} activeStep={0} />);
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
  test("opens the tour with itself and its anchor as focus targets", async () => {
    const user = userEvent.setup();
    const openTour = vi.fn();
    const onClick = vi.fn();
    const onAnchorClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();

    function BeaconWithAnchor() {
      const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
        null,
      );
      return (
        <CoachContextProvider {...createContext({ openTour, showTour: false })}>
          <button ref={setAnchorEl} type="button" onClick={onAnchorClick}>
            Target
          </button>
          <Coach.Beacon
            ref={ref}
            anchorEl={anchorEl}
            onClick={onClick}
            aria-label="Show help"
          />
        </CoachContextProvider>
      );
    }

    render(<BeaconWithAnchor />);

    const anchor = screen.getByRole("button", { name: "Target" });
    await user.click(anchor);
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
    expect(openTour).not.toHaveBeenCalled();

    // jsdom cannot position floating elements, so anchored beacons stay visibility: hidden.
    const beacon = screen.getByLabelText("Show help");
    expect(ref.current).toBe(beacon);
    expect(beacon).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(beacon);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(openTour).toHaveBeenCalledWith({
      element: beacon,
      anchorElRef: expect.objectContaining({ current: anchor }),
    });
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
  });

  test("hides while the tour is open or its anchor is missing", () => {
    function Beacons({ showTour }: { showTour: boolean }) {
      const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
        null,
      );
      return (
        <CoachContextProvider {...createContext({ showTour })}>
          <button ref={setAnchorEl} type="button">
            Target
          </button>
          <Coach.Beacon anchorEl={anchorEl} aria-label="Show help" />
          <Coach.Beacon anchorEl={null} aria-label="Missing" />
        </CoachContextProvider>
      );
    }

    const { rerender } = render(<Beacons showTour={false} />);
    const getBeacon = (label: string) => screen.getByLabelText(label);
    expect(getBeacon("Show help")).not.toHaveAttribute("hidden");
    expect(getBeacon("Missing")).toHaveAttribute("hidden");

    rerender(<Beacons showTour />);
    expect(getBeacon("Show help")).toHaveAttribute("hidden");
    expect(screen.getByRole("button", { name: "Target" })).toBeVisible();
  });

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
