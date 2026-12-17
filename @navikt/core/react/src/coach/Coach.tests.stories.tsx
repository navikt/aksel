import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useImperativeHandle, useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../button";
import { Modal } from "../modal";
import { Popover } from "../popover";
import { Portal } from "../portal";
import { Provider } from "../provider";
import type {
  CoachProps,
  CoachStepContentContext,
  CoachStepItem,
} from "./Coach.types";
import { Coach } from "./index";

const meta = {
  title: "ds-react/Coach/Tests",
  component: Coach,
  parameters: {
    chromatic: { disable: true },
  },
  decorators: [
    (Story) => {
      const [container, setContainer] = useState<HTMLDivElement | null>(null);
      return (
        <Provider rootElement={container ?? undefined}>
          <Story />
          <div ref={setContainer} />
        </Provider>
      );
    },
  ],
  beforeEach: () => {
    globalThis.AKSEL_NO_EXIT_ANIMATIONS = true;
    return () => {
      globalThis.AKSEL_NO_EXIT_ANIMATIONS = false;
    };
  },
} satisfies Meta<typeof Coach>;

export default meta;
type Story = StoryObj<CoachProps>;

const translations = {
  next: "Next",
  previous: "Previous",
  close: "Close",
  finish: "Finish",
};

const dialogSteps: CoachStepItem[] = [
  { title: "Welcome" },
  { title: "Features" },
  { title: "Finished" },
];

const helpSteps: CoachStepItem[] = [{ title: "Help" }];

function Tour({
  steps,
  activeStepIndex: initialStep = null,
  onActiveStepIndexChange,
  onFinish,
}: Pick<
  CoachProps,
  "steps" | "activeStepIndex" | "onActiveStepIndexChange" | "onFinish"
>) {
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(
    initialStep,
  );

  const handleActiveStepIndexChange = (nextStep: number | null) => {
    setActiveStepIndex(nextStep);
    onActiveStepIndexChange?.(nextStep);
  };

  return (
    <>
      <Button onClick={() => handleActiveStepIndexChange(0)}>Start tour</Button>
      <Coach
        steps={steps}
        activeStepIndex={activeStepIndex}
        translations={translations}
        onActiveStepIndexChange={handleActiveStepIndexChange}
        onFinish={onFinish}
      />
    </>
  );
}

function expectLabelledByTitle(popup: HTMLElement, title: string) {
  expect(popup).toHaveAttribute(
    "aria-labelledby",
    within(popup).getByRole("heading", { name: title }).id,
  );
}

function getAnchorPart(popup: HTMLElement, part: "beacon" | "arrow") {
  const className =
    part === "beacon" ? ".aksel-coach__anchor-beacon" : ".aksel-coach__arrow";
  const element = popup.parentElement?.querySelector<HTMLElement>(className);
  if (!element) {
    throw new Error(`Expected an anchor ${part}`);
  }
  return element;
}

// Outside content is hidden from role queries while an anchor step is open.
function getTargetButton(canvasElement: HTMLElement, text: string) {
  const button = within(canvasElement).getByText(text).closest("button");
  if (!button) {
    throw new Error(`Expected a "${text}" button`);
  }
  return button;
}

// Allows for sub-pixel rounding of floating positions.
function expectNear(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);
}

function getCenter(element: Element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

async function clickNext(canvasElement: HTMLElement, title: string) {
  const popup = await within(canvasElement).findByRole("dialog", {
    name: title,
  });
  await userEvent.click(within(popup).getByRole("button", { name: "Next" }));
}

export const UncontrolledNavigation: Story = {
  args: {
    onFinish: fn(),
    onActiveStepIndexChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Coach
        {...args}
        activeStepIndex={undefined}
        defaultActiveStepIndex={null}
        translations={translations}
      >
        <Button ref={setAnchorEl}>Target action</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();

    const beacon = canvas.getByRole("button", { name: "Start tour" });
    await userEvent.click(beacon);

    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    expectLabelledByTitle(first, "Welcome");
    expect(within(first).getByText("1 av 3")).toBeVisible();
    expect(
      within(first).queryByRole("button", { name: "Previous" }),
    ).toBeNull();
    await waitFor(() =>
      expect(within(first).getByRole("button", { name: "Next" })).toHaveFocus(),
    );
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    const second = await canvas.findByRole("dialog", { name: "Features" });
    expectLabelledByTitle(second, "Features");
    expect(within(second).getByText("2 av 3")).toBeVisible();
    await waitFor(() =>
      expect(
        within(second).getByRole("button", { name: "Next" }),
      ).toHaveFocus(),
    );
    await userEvent.click(
      within(second).getByRole("button", { name: "Previous" }),
    );

    const firstAgain = await canvas.findByRole("dialog", { name: "Welcome" });
    await waitFor(() =>
      expect(
        within(firstAgain).getByRole("button", { name: "Next" }),
      ).toHaveFocus(),
    );
    await clickNext(canvasElement, "Welcome");
    await clickNext(canvasElement, "Features");

    const last = await canvas.findByRole("dialog", { name: "Finished" });
    expect(within(last).queryByRole("button", { name: "Next" })).toBeNull();
    const finishButton = within(last).getByRole("button", { name: "Finish" });
    await waitFor(() => expect(finishButton).toHaveFocus());
    expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(finishButton);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(beacon).toHaveFocus());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);

    // Dismissing on the last step via Close does not call onFinish.
    await userEvent.click(beacon);
    await clickNext(canvasElement, "Welcome");
    await clickNext(canvasElement, "Features");
    const dismissedLast = await canvas.findByRole("dialog", {
      name: "Finished",
    });
    await userEvent.click(
      within(dismissedLast).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
};

export const ControlledState: Story = {
  args: {
    steps: dialogSteps,
    onActiveStepIndexChange: fn(),
    onFinish: fn(),
  },
  render: (args) => {
    const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
    const [rejectChanges, setRejectChanges] = useState(false);
    const [rejectClose, setRejectClose] = useState(false);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const handleActiveStepIndexChange = (nextStep: number | null) => {
      args.onActiveStepIndexChange?.(nextStep);
      if (nextStep === null) {
        if (!rejectClose) {
          setActiveStepIndex(null);
        }
        return;
      }
      if (!rejectChanges || activeStepIndex === null) {
        setActiveStepIndex(nextStep);
      }
    };

    return (
      <>
        <label>
          <input
            type="checkbox"
            checked={rejectChanges}
            onChange={(event) => setRejectChanges(event.target.checked)}
          />
          Reject step changes
        </label>
        <label>
          <input
            type="checkbox"
            checked={rejectClose}
            onChange={(event) => setRejectClose(event.target.checked)}
          />
          Reject close
        </label>
        <Coach
          {...args}
          activeStepIndex={activeStepIndex}
          onActiveStepIndexChange={handleActiveStepIndexChange}
          translations={translations}
        >
          <Button ref={setAnchorEl}>Target action</Button>
          <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
        </Coach>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const beacon = await canvas.findByRole("button", { name: "Start tour" });

    // Controlled open, Next, Previous, and Finish.
    await userEvent.click(beacon);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(0);
    await clickNext(canvasElement, "Welcome");
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(
      within(second).getByRole("button", { name: "Previous" }),
    );
    await clickNext(canvasElement, "Welcome");
    await clickNext(canvasElement, "Features");
    const last = await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.click(within(last).getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);

    // Rejected step change stays on current step.
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Reject step changes" }),
    );
    await userEvent.click(beacon);
    await clickNext(canvasElement, "Welcome");
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(1);
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();
    expect(canvas.queryByRole("dialog", { name: "Features" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());

    // Rejected close on Finish keeps the last step open without resetting.
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Reject step changes" }),
    );
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Reject close" }),
    );
    await userEvent.click(beacon);
    await clickNext(canvasElement, "Welcome");
    await clickNext(canvasElement, "Features");
    const lockedLast = await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.click(
      within(lockedLast).getByRole("button", { name: "Finish" }),
    );
    expect(args.onFinish).toHaveBeenCalledTimes(2);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);
    expect(canvas.getByRole("dialog", { name: "Finished" })).toBe(lockedLast);
  },
};

export const DefaultActiveStepIndex: Story = {
  args: {
    steps: dialogSteps,
    defaultActiveStepIndex: 1,
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Coach {...args} translations={translations}>
        <Button ref={setAnchorEl}>Target action</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const second = await canvas.findByRole("dialog", { name: "Features" });
    expect(within(second).getByText("2 av 3")).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
  },
};

export const KeyboardNavigation: Story = {
  args: {
    activeStepIndex: null,
    onActiveStepIndexChange: fn(),
    onFinish: fn(),
    steps: dialogSteps,
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          {...args}
          steps={[
            dialogSteps[0],
            { ...dialogSteps[1], anchor: anchorEl },
            { ...dialogSteps[2], anchor: anchorEl },
          ]}
        />
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const expectFocusIn = async (title: string, button: string) => {
      const popup = await canvas.findByRole("dialog", { name: title });
      await waitFor(() =>
        expect(
          within(popup).getByRole("button", { name: button }),
        ).toHaveFocus(),
      );
    };

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await expectFocusIn("Welcome", "Next");

    // Arrow keys belong to step content and do not change steps.
    await userEvent.keyboard("{ArrowRight}");
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();
    expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Enter}");
    await expectFocusIn("Features", "Next");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}{Enter}");
    await expectFocusIn("Welcome", "Next");
    await userEvent.keyboard("{Enter}");
    await expectFocusIn("Features", "Next");
    await userEvent.keyboard("{Enter}");
    await expectFocusIn("Finished", "Finish");
    expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(5);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);
    expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(6);
    await userEvent.keyboard("{Escape}");
    expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(6);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

function NestedEscapeContent({
  title,
  isFirst,
  isLast,
}: {
  title: React.ReactNode;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Coach.Title>{title}</Coach.Title>
      <Coach.Progress />
      <input
        aria-label="Handles Escape"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
          }
        }}
      />
      <Button ref={setAnchor} onClick={() => setOpen(true)}>
        Open nested help
      </Button>
      <Portal>
        <Popover anchorEl={anchor} open={open} onClose={() => setOpen(false)}>
          <Popover.Content>
            Nested help content
            <Button>Nested popover action</Button>
          </Popover.Content>
        </Popover>
      </Portal>
      <Coach.Footer>
        {!isFirst && (
          <Coach.PreviousTrigger>
            <Button variant="secondary">Previous</Button>
          </Coach.PreviousTrigger>
        )}
        {isLast ? (
          <Coach.CloseTrigger>
            <Button>Close</Button>
          </Coach.CloseTrigger>
        ) : (
          <Coach.NextTrigger>
            <Button>Next</Button>
          </Coach.NextTrigger>
        )}
      </Coach.Footer>
    </>
  );
}

export const NestedEscape: Story = {
  args: {
    activeStepIndex: null,
    onActiveStepIndexChange: fn(),
    onFinish: fn(),
    steps: [],
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const makeContent =
      (title: React.ReactNode) =>
      ({ isFirst, isLast }: CoachStepContentContext) => (
        <NestedEscapeContent title={title} isFirst={isFirst} isLast={isLast} />
      );

    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          {...args}
          steps={[
            {
              ...dialogSteps[0],
              content: makeContent(dialogSteps[0].title),
            },
            {
              ...dialogSteps[2],
              anchor: anchorEl,
              content: makeContent(dialogSteps[2].title),
            },
          ]}
        />
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));

    for (const [stepIndex, title] of ["Welcome", "Finished"].entries()) {
      const popup = await canvas.findByRole("dialog", { name: title });
      await userEvent.click(
        within(popup).getByRole("button", { name: "Open nested help" }),
      );
      expect(await canvas.findByText("Nested help content")).toBeVisible();
      const nestedAction = await canvas.findByRole("button", {
        name: "Nested popover action",
      });
      await userEvent.click(nestedAction);
      expect(nestedAction).toHaveFocus();
      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(canvas.queryByText("Nested help content")).not.toBeVisible(),
      );
      expect(popup).toBeVisible();
      expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(stepIndex + 1);

      await userEvent.click(
        within(popup).getByRole("textbox", { name: "Handles Escape" }),
      );
      await userEvent.keyboard("{Escape}");
      expect(popup).toBeVisible();
      expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(stepIndex + 1);

      if (stepIndex === 0) {
        await userEvent.click(
          within(popup).getByRole("button", { name: "Next" }),
        );
      } else {
        within(popup).getByRole("button", { name: "Previous" }).focus();
        await userEvent.keyboard("{Escape}");
      }
    }

    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onActiveStepIndexChange).toHaveBeenCalledTimes(3);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const MixedSteps: StoryObj = {
  render: () => {
    const [firstEl, setFirstEl] = useState<HTMLButtonElement | null>(null);
    const [secondEl, setSecondEl] = useState<HTMLButtonElement | null>(null);
    return (
      <>
        <Button ref={setFirstEl}>First target</Button>
        <Button ref={setSecondEl}>Second target</Button>
        <Tour
          activeStepIndex={null}
          onActiveStepIndexChange={fn()}
          steps={[
            dialogSteps[0],
            {
              id: "first-anchor",
              anchor: firstEl,
              title: "First anchor",
            },
            {
              id: "second-anchor",
              anchor: {
                element: secondEl,
                placement: "bottom-start",
                beaconOffset: 6,
                offset: 10,
              },
              title: "Second anchor",
            },
            dialogSteps[2],
          ]}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await clickNext(canvasElement, "Welcome");

    const anchor = await canvas.findByRole("dialog", { name: "First anchor" });
    expect(anchor).toHaveAttribute("data-side");
    await waitFor(() =>
      expect(
        within(anchor).getByRole("button", { name: "Next" }),
      ).toHaveFocus(),
    );
    expectLabelledByTitle(anchor, "First anchor");
    expect(canvas.queryByRole("button", { name: "First target" })).toBeNull();
    await userEvent.click(within(anchor).getByRole("button", { name: "Next" }));

    const second = await canvas.findByRole("dialog", { name: "Second anchor" });
    const secondTarget = getTargetButton(canvasElement, "Second target");
    expectLabelledByTitle(second, "Second anchor");
    await waitFor(() => {
      expect(second).toHaveAttribute("data-side", "bottom");
      expect(second).toHaveAttribute("data-align", "start");
      const beaconRect = getAnchorPart(
        second,
        "beacon",
      ).getBoundingClientRect();
      expectNear(
        beaconRect.top,
        secondTarget.getBoundingClientRect().bottom + 6,
      );
      // Configured offset (10) + arrow height (8) between beacon and popup.
      expectNear(second.getBoundingClientRect().top, beaconRect.bottom + 18);
    });

    await userEvent.tab();
    expect(second.contains(document.activeElement)).toBe(true);
    await userEvent.tab({ shift: true });
    expect(second.contains(document.activeElement)).toBe(true);
    await userEvent.click(within(second).getByRole("button", { name: "Next" }));

    const last = await canvas.findByRole("dialog", { name: "Finished" });
    await waitFor(() =>
      expect(
        within(last).getByRole("button", { name: "Finish" }),
      ).toHaveFocus(),
    );
    await userEvent.click(
      within(last).getByRole("button", { name: "Previous" }),
    );
    await canvas.findByRole("dialog", { name: "Second anchor" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
  },
};

export const AnchorBeaconAndArrow: StoryObj = {
  render: () => {
    const [centerEl, setCenterEl] = useState<HTMLButtonElement | null>(null);
    const [topEl, setTopEl] = useState<HTMLButtonElement | null>(null);
    const steps: CoachStepItem[] = [
      {
        id: "right",
        anchor: {
          element: centerEl,
          beaconPlacement: "right",
        },
        title: "Right beacon",
      },
      {
        id: "flipped",
        anchor: {
          element: topEl,
          beaconPlacement: "top",
        },
        title: "Flipped popup",
      },
    ];
    return (
      <>
        <Button
          ref={setCenterEl}
          style={{ position: "fixed", top: "50%", left: "30%" }}
        >
          Center target
        </Button>
        <Button
          ref={setTopEl}
          style={{ position: "fixed", top: "48px", left: "50%" }}
        >
          Top target
        </Button>
        <Coach
          defaultActiveStepIndex={0}
          steps={steps}
          translations={translations}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const first = await canvas.findByRole("dialog", { name: "Right beacon" });
    const centerTarget = getTargetButton(canvasElement, "Center target");
    const firstBeacon = getAnchorPart(first, "beacon");
    expect(firstBeacon).toHaveAttribute("aria-hidden", "true");
    await waitFor(() => {
      expect(first).toHaveAttribute("data-side", "right");
      const targetRect = centerTarget.getBoundingClientRect();
      expectNear(firstBeacon.getBoundingClientRect().left, targetRect.right);
      expectNear(getCenter(firstBeacon).y, getCenter(centerTarget).y);
      expectNear(
        getCenter(getAnchorPart(first, "arrow")).y,
        getCenter(firstBeacon).y,
      );
    });

    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    // Not enough room above, so only the popup moves; the beacon stays above the anchor.
    const second = await canvas.findByRole("dialog", { name: "Flipped popup" });
    const topTarget = getTargetButton(canvasElement, "Top target");
    const secondBeacon = getAnchorPart(second, "beacon");
    await waitFor(() => {
      expect(second).not.toHaveAttribute("data-side", "top");
      const beaconRect = secondBeacon.getBoundingClientRect();
      expectNear(beaconRect.bottom, topTarget.getBoundingClientRect().top);
      const arrowCenter = getCenter(getAnchorPart(second, "arrow"));
      const side = second.getAttribute("data-side");
      const [axis, start, end] =
        side === "left" || side === "right"
          ? (["y", beaconRect.top, beaconRect.bottom] as const)
          : (["x", beaconRect.left, beaconRect.right] as const);
      expect(arrowCenter[axis]).toBeGreaterThanOrEqual(start);
      expect(arrowCenter[axis]).toBeLessThanOrEqual(end);
    });
  },
};

export const SingleStep: Story = {
  args: {
    steps: [
      {
        id: "announcement",
        title: "Announcement",
        description: "This tour has one step.",
      },
    ],
    activeStepIndex: null,
    onActiveStepIndexChange: fn(),
    onFinish: fn(),
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const launcher = canvas.getByRole("button", { name: "Start tour" });
    await userEvent.click(launcher);

    const popup = await canvas.findByRole("dialog", { name: "Announcement" });
    expectLabelledByTitle(popup, "Announcement");
    expect(within(popup).getByText("This tour has one step.")).toBeVisible();
    expect(within(popup).queryByText(/av 1/)).toBeNull();
    expect(
      within(popup).getByRole("heading", { name: "Announcement" })
        .parentElement,
    ).toHaveClass("aksel-coach__top-bar");
    expect(within(popup).queryByRole("button", { name: "Next" })).toBeNull();
    expect(
      within(popup).queryByRole("button", { name: "Previous" }),
    ).toBeNull();
    await waitFor(() =>
      expect(
        within(popup).getByRole("button", { name: "Finish" }),
      ).toHaveFocus(),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(launcher).toHaveFocus());
    expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(launcher);
    const reopened = await canvas.findByRole("dialog", {
      name: "Announcement",
    });
    await userEvent.click(
      within(reopened).getByRole("button", { name: "Finish" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
};

export const DisabledNextInitialFocus: StoryObj = {
  render: () => (
    <Tour
      steps={dialogSteps.map((step) => ({
        ...step,
        content: (
          <>
            <Coach.Title>{step.title}</Coach.Title>
            <Coach.Footer>
              <Coach.CloseTrigger>
                <Button>Close</Button>
              </Coach.CloseTrigger>
              <Coach.NextTrigger>
                <Button disabled>Next</Button>
              </Coach.NextTrigger>
            </Coach.Footer>
          </>
        ),
      }))}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const launcher = canvas.getByRole("button", { name: "Start tour" });
    await userEvent.click(launcher);

    const popup = await canvas.findByRole("dialog", { name: "Welcome" });
    expect(within(popup).getByRole("button", { name: "Next" })).toBeDisabled();
    await waitFor(() =>
      expect(
        within(popup).getByRole("button", { name: "Close" }),
      ).toHaveFocus(),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(launcher).toHaveFocus());
  },
};

export const CustomStepContent: StoryObj<
  Pick<CoachProps, "onFinish" | "onActiveStepIndexChange">
> = {
  args: {
    onFinish: fn(),
    onActiveStepIndexChange: fn(),
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          activeStepIndex={null}
          onActiveStepIndexChange={args.onActiveStepIndexChange}
          onFinish={args.onFinish}
          steps={[
            {
              id: "direct",
              title: "Default title",
              description: "Default description",
              image: <svg role="img" aria-label="Illustration" />,
              content: (
                <>
                  <Coach.Title>Custom illustration layout</Coach.Title>
                  <Coach.Description>
                    Custom layout replaces default fields.
                  </Coach.Description>
                  <Coach.Image>
                    <svg role="img" aria-label="Illustration" />
                  </Coach.Image>
                  <Coach.Footer>
                    <Coach.NextTrigger>
                      <Button>Next</Button>
                    </Coach.NextTrigger>
                  </Coach.Footer>
                </>
              ),
            },
            {
              id: "callback",
              title: "Callback fallback title",
              content: ({ index }: CoachStepContentContext) => (
                <>
                  <Coach.Title id="custom-step-title">
                    Custom Features
                  </Coach.Title>
                  <Coach.Description>
                    Custom layout for step {index + 1}
                  </Coach.Description>
                  <Coach.Progress />
                  <Coach.Footer>
                    <Coach.PreviousTrigger>
                      <Button>Go back</Button>
                    </Coach.PreviousTrigger>
                    <Coach.NextTrigger>
                      <Button>Continue</Button>
                    </Coach.NextTrigger>
                  </Coach.Footer>
                </>
              ),
            },
            {
              id: "null-fallback",
              title: "Null fallback",
              content: null,
            },
            {
              id: "boolean-callback-fallback",
              title: "Boolean fallback",
              content: () => false,
            },
            {
              id: "anchor-custom",
              anchor: anchorEl,
              title: "Unused title",
              "aria-labelledby": "custom-anchor-label",
              content: (
                <>
                  <Coach.Title>Custom title</Coach.Title>
                  <Coach.Description id="custom-anchor-label">
                    Custom accessible name
                  </Coach.Description>
                  <Coach.Footer>
                    <Coach.PreviousTrigger>
                      <Button>Back</Button>
                    </Coach.PreviousTrigger>
                    <Coach.NextTrigger>
                      <Button>Done</Button>
                    </Coach.NextTrigger>
                  </Coach.Footer>
                </>
              ),
            },
          ]}
        />
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));

    // Direct custom content replaces default title/description/image without duplicating them.
    const first = await canvas.findByRole("dialog", {
      name: "Custom illustration layout",
    });
    expect(within(first).queryByText("Default description")).toBeNull();
    expect(
      within(first).getAllByRole("img", { name: "Illustration" }),
    ).toHaveLength(1);
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    // Callback content receives position context and supports custom title id.
    const second = await canvas.findByRole("dialog", {
      name: "Custom Features",
    });
    expect(second).toHaveAttribute("aria-labelledby", "custom-step-title");
    expect(second).not.toHaveAttribute("aria-label");
    expect(within(second).getByText("Custom layout for step 2")).toBeVisible();
    expect(within(second).getByText("2 av 5")).toBeVisible();
    await userEvent.click(
      within(second).getByRole("button", { name: "Continue" }),
    );

    // Null and boolean content results fall back to the default layout.
    const third = await canvas.findByRole("dialog", { name: "Null fallback" });
    expect(within(third).getByText("3 av 5")).toBeVisible();
    await userEvent.click(within(third).getByRole("button", { name: "Next" }));

    const fourth = await canvas.findByRole("dialog", {
      name: "Boolean fallback",
    });
    expect(within(fourth).getByText("4 av 5")).toBeVisible();
    await userEvent.click(within(fourth).getByRole("button", { name: "Next" }));

    // Step-level aria-labelledby overrides Coach.Title; NextTrigger on last step calls onFinish.
    const fifth = await canvas.findByRole("dialog", {
      name: "Custom accessible name",
    });
    expect(
      within(fifth).getByRole("heading", { name: "Custom title" }),
    ).toBeVisible();
    expect(within(fifth).queryByText("Unused title")).toBeNull();
    expect(fifth).not.toHaveAttribute("aria-label");
    expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(within(fifth).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepIndexChange).toHaveBeenLastCalledWith(null);
  },
};

function DynamicCustomStep({
  index,
  totalSteps,
  isFirst,
  isLast,
  revision,
  onRerender,
  onRemoveLastStep,
}: CoachStepContentContext & {
  revision: number;
  onRerender: () => void;
  onRemoveLastStep: () => void;
}) {
  const [value, setValue] = useState("");

  return (
    <>
      <Coach.Title>Step {index + 1}</Coach.Title>
      <p>
        index: {index}, total: {totalSteps}, first: {String(isFirst)}, last:{" "}
        {String(isLast)}
      </p>
      <label>
        Favorite color
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <Coach.Footer>
        <Button onClick={onRerender}>Rerender parent ({revision})</Button>
        {totalSteps > 2 && (
          <Button onClick={onRemoveLastStep}>Remove last step</Button>
        )}
        {!isFirst && (
          <Coach.PreviousTrigger>
            <Button variant="secondary">Previous</Button>
          </Coach.PreviousTrigger>
        )}
        {isLast ? (
          <Coach.CloseTrigger>
            <Button>Close</Button>
          </Coach.CloseTrigger>
        ) : (
          <Coach.NextTrigger>
            <Button>Next</Button>
          </Coach.NextTrigger>
        )}
      </Coach.Footer>
    </>
  );
}

export const CustomContentDynamicUpdates: StoryObj = {
  render: () => {
    const [revision, setRevision] = useState(0);
    const [includeLastStep, setIncludeLastStep] = useState(true);
    const steps: CoachStepItem[] = [0, 1, 2]
      .slice(0, includeLastStep ? 3 : 2)
      .map((index) => ({
        id: `step-${index}`,
        title: `Step ${index + 1}`,
        content: (context: CoachStepContentContext) => (
          <DynamicCustomStep
            {...context}
            revision={revision}
            onRerender={() => setRevision((value) => value + 1)}
            onRemoveLastStep={() => setIncludeLastStep(false)}
          />
        ),
      }));

    return (
      <Coach activeStepIndex={1} steps={steps} translations={translations} />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", { name: "Step 2" });

    // Parent rerender preserves local state inside callback-rendered step content.
    const input = within(popup).getByRole("textbox", {
      name: "Favorite color",
    });
    await userEvent.type(input, "blue");
    await userEvent.click(
      within(popup).getByRole("button", { name: "Rerender parent (0)" }),
    );
    expect(input).toHaveValue("blue");
    expect(
      within(popup).getByRole("button", { name: "Rerender parent (1)" }),
    ).toBeVisible();

    // Shrinking steps updates context values and footer actions live.
    expect(
      within(popup).getByText("index: 1, total: 3, first: false, last: false"),
    ).toBeVisible();
    await userEvent.click(
      within(popup).getByRole("button", { name: "Remove last step" }),
    );
    expect(
      within(popup).getByText("index: 1, total: 2, first: false, last: true"),
    ).toBeVisible();
    expect(within(popup).getByRole("button", { name: "Close" })).toBeVisible();
  },
};

function ReindexedAnchorContent({
  onRemovePreviousStep,
}: {
  onRemovePreviousStep: () => void;
}) {
  const [value, setValue] = useState("");

  return (
    <>
      <Coach.Title>Stable anchor</Coach.Title>
      <label>
        Persistent value
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <Button onClick={onRemovePreviousStep}>Remove previous step</Button>
    </>
  );
}

export const StableAnchorAfterPreviousStepRemoval: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [includePreviousStep, setIncludePreviousStep] = useState(true);
    const [activeStepIndex, setActiveStepIndex] = useState<number | null>(1);
    const steps: CoachStepItem[] = [
      ...(includePreviousStep
        ? [{ id: "previous", title: "Previous step" }]
        : []),
      {
        id: "stable-anchor",
        anchor: anchorEl,
        title: "Stable anchor",
        content: (
          <ReindexedAnchorContent
            onRemovePreviousStep={() => {
              setIncludePreviousStep(false);
              setActiveStepIndex(0);
            }}
          />
        ),
      },
    ];

    return (
      <>
        <Button ref={setAnchorEl}>Anchor</Button>
        <Coach
          activeStepIndex={activeStepIndex}
          steps={steps}
          translations={translations}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", { name: "Stable anchor" });
    await waitFor(() => expect(popup).toHaveAttribute("data-side"));

    const input = within(popup).getByRole("textbox", {
      name: "Persistent value",
    });
    await userEvent.type(input, "keep this value");
    await userEvent.click(
      within(popup).getByRole("button", { name: "Remove previous step" }),
    );

    expect(canvas.getByRole("dialog", { name: "Stable anchor" })).toBe(popup);
    expect(
      within(popup).getByRole("textbox", { name: "Persistent value" }),
    ).toHaveValue("keep this value");
  },
};

async function expectBeaconOnRightEdge(
  beacon: HTMLElement,
  anchor: HTMLElement,
) {
  await waitFor(() => {
    expectNear(
      beacon.getBoundingClientRect().left,
      anchor.getBoundingClientRect().right,
    );
    expectNear(getCenter(beacon).y, getCenter(anchor).y);
  });
}

export const Beacon: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [customEl, setCustomEl] = useState<HTMLButtonElement | null>(null);
    const [labelEl, setLabelEl] = useState<HTMLSpanElement | null>(null);
    return (
      <Coach
        steps={helpSteps}
        translations={{ ...translations, openCoach: "Show help" }}
      >
        <Button ref={setAnchorEl}>Target action</Button>
        <Coach.Beacon anchorEl={anchorEl} />
        <Button ref={setCustomEl}>Other action</Button>
        <Coach.Beacon anchorEl={customEl} aria-label="Custom help" />
        <span id="beacon-label" ref={setLabelEl}>
          Help for target action
        </span>
        <Coach.Beacon anchorEl={labelEl} aria-labelledby="beacon-label" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole("button", { name: "Target action" });
    const beacon = await canvas.findByRole("button", { name: "Show help" });
    expect(beacon).toHaveAttribute("aria-haspopup", "dialog");
    await expectBeaconOnRightEdge(beacon, target);
    expect(
      await canvas.findByRole("button", { name: "Custom help" }),
    ).toBeVisible();
    const labelledBeacon = await canvas.findByRole("button", {
      name: "Help for target action",
    });
    expect(labelledBeacon).toHaveAttribute(
      "aria-labelledby",
      canvas.getByText("Help for target action").id,
    );
    expect(labelledBeacon).not.toHaveAttribute("aria-label");

    await userEvent.click(target);
    expect(canvas.queryByRole("dialog")).toBeNull();

    // The beacon follows its anchor in tab order.
    await userEvent.tab();
    expect(beacon).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await canvas.findByRole("dialog", { name: "Help" });
    expect(beacon).not.toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(beacon).toHaveFocus());
    expect(beacon).toBeVisible();
  },
};

export const BeaconFocusFallback: StoryObj = {
  render: () => {
    const targetRef = useRef<HTMLButtonElement>(null);
    const [finished, setFinished] = useState(false);
    const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
    return (
      <Coach
        activeStepIndex={activeStepIndex}
        onActiveStepIndexChange={(stepIndex) => {
          if (stepIndex === 0) {
            setTimeout(() => setActiveStepIndex(stepIndex), 50);
          } else {
            setActiveStepIndex(stepIndex);
          }
        }}
        steps={[
          {
            id: "help",
            anchor: () => targetRef.current,
            title: "Help",
          },
        ]}
        translations={translations}
        onFinish={() => setFinished(true)}
      >
        <Button ref={targetRef}>Target action</Button>
        {!finished && (
          <Coach.Beacon
            anchorEl={() => targetRef.current}
            aria-label="Show help"
          />
        )}
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Show help" }),
    );
    const popup = await canvas.findByRole("dialog", { name: "Help" });
    expect(popup).toHaveAttribute("data-side");
    await userEvent.click(
      within(popup).getByRole("button", { name: "Finish" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(canvas.queryByRole("button", { name: "Show help" })).toBeNull();
    // Focus falls back to the anchor when the beacon is removed on finish.
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Target action" }),
      ).toHaveFocus(),
    );
  },
};

export const AnchorInsideModal: StoryObj = {
  render: () => {
    const [modalOpen, setModalOpen] = useState(true);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [popoverAnchor, setPopoverAnchor] =
      useState<HTMLButtonElement | null>(null);
    const [popoverOpen, setPopoverOpen] = useState(false);

    return (
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        header={{ heading: "Outer modal" }}
      >
        <Modal.Body>
          <Coach
            steps={[
              {
                id: "modal",
                anchor: anchorEl,
                title: "Modal anchor",
                description: "Anchored inside a modal",
              },
              {
                id: "modal-dialog",
                title: "Modal dialog",
                content: () => (
                  <>
                    <Coach.Title>Modal dialog</Coach.Title>
                    <Button
                      ref={setPopoverAnchor}
                      onClick={() => setPopoverOpen(true)}
                    >
                      Open nested help
                    </Button>
                    <Popover
                      anchorEl={popoverAnchor}
                      open={popoverOpen}
                      onClose={() => setPopoverOpen(false)}
                    >
                      <Popover.Content>Nested help content</Popover.Content>
                    </Popover>
                    <Coach.Footer>
                      <Coach.NextTrigger>
                        <Button>Finish</Button>
                      </Coach.NextTrigger>
                    </Coach.Footer>
                  </>
                ),
              },
            ]}
            translations={translations}
          >
            <Button ref={setAnchorEl}>Modal target</Button>
            <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
          </Coach>
        </Modal.Body>
      </Modal>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const modal = await canvas.findByRole("dialog", { name: "Outer modal" });
    const beacon = await within(modal).findByRole("button", {
      name: "Start tour",
    });
    await expectBeaconOnRightEdge(
      beacon,
      within(modal).getByRole("button", { name: "Modal target" }),
    );

    // Track Escape events reaching document so we can verify both preventDefault()
    // (which blocks native <dialog> cancel) and stopPropagation() once Coach is closed.
    const documentEscapes: KeyboardEvent[] = [];
    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        documentEscapes.push(event);
      }
    };
    document.addEventListener("keydown", onDocumentKeyDown);

    try {
      // Pressing Escape on an anchor step closes only Coach, leaving Modal open.
      await userEvent.click(beacon);
      const popup = await within(modal).findByRole("dialog", {
        name: "Modal anchor",
      });
      expect(modal.contains(popup)).toBe(true);
      await waitFor(() =>
        expect(
          within(popup).getByRole("button", { name: "Next" }),
        ).toHaveFocus(),
      );
      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(
          within(modal).queryByRole("dialog", { name: "Modal anchor" }),
        ).toBeNull(),
      );
      expect(
        documentEscapes[documentEscapes.length - 1]?.defaultPrevented,
      ).toBe(true);
      expect(modal).toHaveAttribute("open");
      await waitFor(() => expect(beacon).toHaveFocus());

      // Nested Popover inside a dialog step closes before Coach, which closes before Modal.
      await userEvent.click(beacon);
      const anchorAgain = await within(modal).findByRole("dialog", {
        name: "Modal anchor",
      });
      await userEvent.click(
        within(anchorAgain).getByRole("button", { name: "Next" }),
      );
      const dialogStep = await within(modal).findByRole("dialog", {
        name: "Modal dialog",
      });
      expect(modal.contains(dialogStep)).toBe(true);

      await userEvent.click(
        within(dialogStep).getByRole("button", { name: "Open nested help" }),
      );
      expect(
        await within(modal).findByText("Nested help content"),
      ).toBeVisible();

      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(
          within(modal).queryByText("Nested help content"),
        ).not.toBeVisible(),
      );
      expect(
        documentEscapes[documentEscapes.length - 1]?.defaultPrevented,
      ).toBe(true);
      expect(dialogStep).toBeVisible();
      expect(modal).toHaveAttribute("open");

      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(
          within(modal).queryByRole("dialog", { name: "Modal dialog" }),
        ).toBeNull(),
      );
      expect(
        documentEscapes[documentEscapes.length - 1]?.defaultPrevented,
      ).toBe(true);
      expect(modal).toHaveAttribute("open");
      await waitFor(() => expect(beacon).toHaveFocus());

      // Completing the tour via Finish still returns focus to the beacon.
      await userEvent.click(beacon);
      await userEvent.click(
        within(
          await within(modal).findByRole("dialog", { name: "Modal anchor" }),
        ).getByRole("button", { name: "Next" }),
      );
      const dialogStepAgain = await within(modal).findByRole("dialog", {
        name: "Modal dialog",
      });
      await userEvent.click(
        within(dialogStepAgain).getByRole("button", { name: "Finish" }),
      );
      await waitFor(() =>
        expect(
          within(modal).queryByRole("dialog", { name: "Modal dialog" }),
        ).toBeNull(),
      );
      await waitFor(() => expect(beacon).toHaveFocus());

      // Once Coach is closed, Modal resumes stopping Escape propagation to document
      // without preventing default, so native <dialog> cancel closes only Modal.
      const escapesBeforeModal = documentEscapes.length;
      const modalEscape = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      });
      beacon.dispatchEvent(modalEscape);
      expect(modalEscape.defaultPrevented).toBe(false);
      expect(documentEscapes).toHaveLength(escapesBeforeModal);
    } finally {
      document.removeEventListener("keydown", onDocumentKeyDown);
    }
  },
};

// Owns its own mount state, so Coach's owner only re-renders through the ref callback.
const ChildOwnedTarget = React.forwardRef<
  () => void,
  { onAnchor: (element: HTMLButtonElement | null) => void }
>(({ onAnchor }, toggleRef) => {
  const [mounted, setMounted] = useState(false);
  useImperativeHandle(toggleRef, () => () => setMounted((prev) => !prev), []);

  return mounted ? <Button ref={onAnchor}>Dynamic target</Button> : null;
});

export const AnchorFallback: StoryObj = {
  render: () => {
    const [validEl, setValidEl] = useState<HTMLButtonElement | null>(null);
    const [dynamicEl, setDynamicEl] = useState<HTMLButtonElement | null>(null);
    const toggleTargetRef = useRef<() => void>(null);

    return (
      <>
        <Button ref={setValidEl}>Target</Button>
        <ChildOwnedTarget ref={toggleTargetRef} onAnchor={setDynamicEl} />
        <Coach
          translations={translations}
          steps={[
            {
              id: "valid",
              anchor: validEl,
              title: "Valid anchor",
            },
            {
              id: "dynamic",
              anchor: dynamicEl,
              title: "Dynamic step",
              content: (
                <>
                  <Coach.Footer>
                    <Button onClick={() => toggleTargetRef.current?.()}>
                      Toggle target
                    </Button>
                    <Coach.PreviousTrigger>
                      <Button variant="secondary">Previous</Button>
                    </Coach.PreviousTrigger>
                    <Coach.CloseTrigger>
                      <Button>Close</Button>
                    </Coach.CloseTrigger>
                  </Coach.Footer>
                </>
              ),
            },
          ]}
        >
          <Coach.Beacon anchorEl={validEl} aria-label="Start tour" />
        </Coach>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const beacon = await canvas.findByRole("button", { name: "Start tour" });
    await userEvent.click(beacon);

    const first = await canvas.findByRole("dialog", { name: "Valid anchor" });
    expect(first).toHaveAttribute("data-side");
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    // Missing anchor falls back to a centered dialog, then promotes to anchored once mounted.
    const fallback = await canvas.findByRole("dialog", {
      name: "Dynamic step",
    });
    expect(fallback).not.toHaveAttribute("data-side");
    expect(fallback).toHaveAttribute("aria-label", "Dynamic step");
    expect(fallback).not.toHaveAttribute("aria-labelledby");
    expect(within(fallback).queryByRole("heading")).toBeNull();

    await userEvent.click(
      within(fallback).getByRole("button", { name: "Toggle target" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("dialog", { name: "Dynamic step" }),
      ).toHaveAttribute("data-side"),
    );

    const anchored = canvas.getByRole("dialog", { name: "Dynamic step" });
    expect(anchored).toHaveAttribute("aria-label", "Dynamic step");
    expect(anchored).not.toHaveAttribute("aria-labelledby");
    await userEvent.click(
      within(anchored).getByRole("button", { name: "Toggle target" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("dialog", { name: "Dynamic step" }),
      ).not.toHaveAttribute("data-side"),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());

    await userEvent.click(beacon);
    await canvas.findByRole("dialog", { name: "Valid anchor" });
  },
};
