import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../button";
import { Modal } from "../modal";
import { Popover } from "../popover";
import { Portal } from "../portal";
import { Provider } from "../provider";
import type { CoachProps, CoachStepItem } from "./Coach.types";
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
};

const dialogSteps: CoachStepItem[] = [
  { id: "welcome", type: "dialog", title: "Welcome" },
  { id: "features", type: "dialog", title: "Features" },
  { id: "finished", type: "dialog", title: "Finished" },
];

const helpSteps: CoachStepItem[] = [
  { id: "help", type: "dialog", title: "Help" },
];

function Tour({
  controlled = false,
  ...props
}: CoachProps & { controlled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(props.defaultStep ?? 0);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Start tour</Button>
      <Coach
        {...props}
        open={open}
        translations={translations}
        step={controlled ? step : props.step}
        onStepChange={(nextStep) => {
          if (controlled) {
            setStep(nextStep);
          }
          props.onStepChange?.(nextStep);
        }}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          props.onOpenChange?.(nextOpen);
        }}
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

export const UncontrolledNavigation: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onFinish: fn(),
    onStepChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));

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
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    const last = await canvas.findByRole("dialog", { name: "Finished" });
    expect(within(last).queryByRole("button", { name: "Next" })).toBeNull();
    const closeButtons = within(last).getAllByRole("button", { name: "Close" });
    await waitFor(() =>
      expect(closeButtons[closeButtons.length - 1]).toHaveFocus(),
    );
    await userEvent.click(
      within(last).getByRole("button", { name: "Previous" }),
    );
    const secondAgain = await canvas.findByRole("dialog", { name: "Features" });
    await waitFor(() =>
      expect(
        within(secondAgain).getByRole("button", { name: "Next" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowRight}");
    const lastAgain = await canvas.findByRole("dialog", { name: "Finished" });
    const finalCloseButtons = within(lastAgain).getAllByRole("button", {
      name: "Close",
    });
    await waitFor(() =>
      expect(finalCloseButtons[finalCloseButtons.length - 1]).toHaveFocus(),
    );
    expect(args.onFinish).not.toHaveBeenCalled();
    await userEvent.click(finalCloseButtons[finalCloseButtons.length - 1]);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Start tour" })).toHaveFocus(),
    );
    expect(args.onStepChange).toHaveBeenNthCalledWith(1, 1);
    expect(args.onStepChange).toHaveBeenNthCalledWith(2, 0);
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
    expect(args.onFinish).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const reopened = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(
      within(reopened).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const dismissedLast = await canvas.findByRole("dialog", {
      name: "Finished",
    });
    await userEvent.click(
      within(dismissedLast).getAllByRole("button", { name: "Close" })[0],
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenCalledTimes(3);
  },
};

export const ShrinkingSteps: Story = {
  args: {
    steps: dialogSteps,
  },
  render: () => {
    const [steps, setSteps] = useState(dialogSteps);
    return (
      <>
        <Button onClick={() => setSteps(dialogSteps)}>Restore steps</Button>
        <Coach
          open
          step={1}
          steps={steps}
          renderStep={({ id }, { defaultContent }) => (
            <>
              {defaultContent}
              <p>{id.toUpperCase()}</p>
              <Button onClick={() => setSteps(dialogSteps.slice(0, 1))}>
                Remove active step
              </Button>
            </>
          )}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", { name: "Features" });
    expect(within(popup).getByText("FEATURES")).toBeVisible();
    await userEvent.click(
      within(popup).getByRole("button", { name: "Remove active step" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await userEvent.click(
      canvas.getByRole("button", { name: "Restore steps" }),
    );
    expect(
      await canvas.findByRole("dialog", { name: "Features" }),
    ).toBeVisible();
  },
};

export const ControlledNavigation: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onStepChange: fn(),
    steps: dialogSteps,
    defaultStep: 1,
  },
  render: (args) => <Tour {...args} controlled />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(
      within(second).getByRole("button", { name: "Previous" }),
    );
    await canvas.findByRole("dialog", { name: "Welcome" });
    expect(args.onStepChange).toHaveBeenCalledWith(0);
  },
};

export const ControlledStepDoesNotAdvanceItself: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onStepChange: fn(),
    step: 0,
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const popup = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(within(popup).getByRole("button", { name: "Next" }));
    expect(args.onStepChange).toHaveBeenCalledWith(1);
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();
    expect(canvas.queryByRole("dialog", { name: "Features" })).toBeNull();
  },
};

export const ControlledCloseDoesNotResetStep: Story = {
  args: {
    open: true,
    defaultStep: 1,
    steps: dialogSteps,
    onOpenChange: fn(),
    onFinish: fn(),
    onStepChange: fn(),
  },
  render: (args) => <Coach {...args} translations={translations} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(within(second).getByRole("button", { name: "Next" }));
    const last = await canvas.findByRole("dialog", { name: "Finished" });
    const closeButtons = within(last).getAllByRole("button", { name: "Close" });
    await userEvent.click(closeButtons[closeButtons.length - 1]);

    expect(args.onOpenChange).toHaveBeenCalledWith(false);
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(canvas.getByRole("dialog", { name: "Finished" })).toBe(last);
    expect(args.onStepChange).toHaveBeenCalledTimes(1);
    expect(args.onStepChange).toHaveBeenCalledWith(2);
  },
};

export const DefaultStep: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    steps: dialogSteps,
    defaultStep: 1,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const second = await canvas.findByRole("dialog", { name: "Features" });
    expect(within(second).getByText("2 av 3")).toBeVisible();
    await userEvent.click(within(second).getByRole("button", { name: "Next" }));
    await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Features" });
  },
};

export const KeyboardNavigation: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onFinish: fn(),
    onStepChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowLeft}");
    expect(args.onStepChange).not.toHaveBeenCalled();
    expect(args.onOpenChange).not.toHaveBeenCalled();
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();

    await userEvent.keyboard("{ArrowRight}");
    await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.keyboard("{ArrowLeft}");
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.keyboard("{ArrowRight}");
    expect(args.onOpenChange).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
    expect(args.onStepChange).toHaveBeenCalledTimes(4);
    expect(args.onStepChange).toHaveBeenLastCalledWith(2);
    await userEvent.keyboard("{ArrowRight}{Escape}");
    expect(args.onStepChange).toHaveBeenCalledTimes(4);
    expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const KeyboardNavigationInCustomContent: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onStepChange: fn(),
    steps: dialogSteps,
    renderStep: (_step, { defaultContent }) => (
      <>
        {defaultContent}
        <input aria-label="Name" defaultValue="Coach" />
        <textarea aria-label="Notes" defaultValue="Notes" />
        <select aria-label="Choice" defaultValue="first">
          <option value="first">First</option>
          <option value="second">Second</option>
        </select>
        {/* biome-ignore lint/a11y/useSemanticElements: Exercise a contenteditable editor rather than a native input. */}
        <div
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Editor"
          tabIndex={0}
        >
          <span>Editable content</span>
        </div>
        <Button
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
            }
          }}
        >
          Handles arrows
        </Button>
      </>
    ),
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    const name = within(first).getByRole<HTMLInputElement>("textbox", {
      name: "Name",
    });
    await userEvent.click(name);
    await userEvent.keyboard("{End}{ArrowLeft}");
    expect(name.selectionStart).toBe(4);
    await userEvent.keyboard("{ArrowRight}");
    expect(name.selectionStart).toBe(5);

    for (const control of [
      within(first).getByRole("textbox", { name: "Notes" }),
      within(first).getByRole("combobox", { name: "Choice" }),
      within(first).getByRole("textbox", { name: "Editor" }),
      within(first).getByRole("button", { name: "Handles arrows" }),
    ]) {
      await userEvent.click(control);
      await userEvent.keyboard("{ArrowRight}{ArrowLeft}");
      expect(first).toHaveAccessibleName("Welcome");
    }

    const next = within(first).getByRole("button", { name: "Next" });
    await userEvent.click(
      within(first).getByRole("heading", { name: "Welcome" }),
    );
    next.focus();
    expect(next).toHaveFocus();
    await userEvent.keyboard(
      "{Shift>}{ArrowRight}{/Shift}{Control>}{ArrowRight}{/Control}{Alt>}{ArrowRight}{/Alt}{Meta>}{ArrowRight}{/Meta}",
    );
    expect(args.onStepChange).not.toHaveBeenCalled();

    await userEvent.keyboard("{ArrowRight}");
    const second = await canvas.findByRole("dialog", { name: "Features" });
    within(second).getByRole("button", { name: "Previous" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const last = await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.click(within(last).getByRole("textbox", { name: "Name" }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

export const AnchorKeyboardNavigationInCustomContent: Story = {
  ...KeyboardNavigationInCustomContent,
  play: KeyboardNavigationInCustomContent.play,
  render: (args) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button ref={anchorRef}>Target</Button>
        <Tour
          {...args}
          steps={dialogSteps.map((step) => ({
            ...step,
            type: "anchor",
            anchorRef,
          }))}
        />
      </>
    );
  },
};

function NestedEscapeContent({ children }: { children: React.ReactNode }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      {children}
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
          <Popover.Content>Nested help content</Popover.Content>
        </Popover>
      </Portal>
    </>
  );
}

export const NestedEscape: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    onFinish: fn(),
    steps: [dialogSteps[0], dialogSteps[2]],
    renderStep: (_step, { defaultContent }) => (
      <NestedEscapeContent>{defaultContent}</NestedEscapeContent>
    ),
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));

    for (const title of ["Welcome", "Finished"]) {
      const popup = await canvas.findByRole("dialog", { name: title });
      await userEvent.click(
        within(popup).getByRole("button", { name: "Open nested help" }),
      );
      expect(await canvas.findByText("Nested help content")).toBeVisible();
      await userEvent.keyboard("{Escape}");
      await waitFor(() =>
        expect(canvas.queryByText("Nested help content")).not.toBeVisible(),
      );
      expect(popup).toBeVisible();
      expect(args.onOpenChange).not.toHaveBeenCalled();

      await userEvent.click(
        within(popup).getByRole("textbox", { name: "Handles Escape" }),
      );
      await userEvent.keyboard("{Escape}");
      expect(popup).toBeVisible();
      expect(args.onOpenChange).not.toHaveBeenCalled();

      if (title === "Welcome") {
        await userEvent.click(
          within(popup).getByRole("button", { name: "Next" }),
        );
      } else {
        within(popup).getByRole("button", { name: "Previous" }).focus();
        await userEvent.keyboard("{Escape}");
      }
    }

    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const AnchorNestedEscape: Story = {
  ...NestedEscape,
  play: NestedEscape.play,
  render: (args) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button ref={anchorRef}>Target</Button>
        <Tour
          {...args}
          steps={[dialogSteps[0], dialogSteps[2]].map((step) => ({
            ...step,
            type: "anchor",
            anchorRef,
          }))}
        />
      </>
    );
  },
};

export const MixedSteps: StoryObj = {
  render: () => {
    const firstRef = useRef<HTMLButtonElement>(null);
    const secondRef = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button ref={firstRef}>First target</Button>
        <Button ref={secondRef}>Second target</Button>
        <Tour
          open={false}
          onOpenChange={fn()}
          steps={[
            dialogSteps[0],
            {
              id: "first-anchor",
              type: "anchor",
              anchorRef: firstRef,
              title: "First anchor",
            },
            {
              id: "second-anchor",
              type: "anchor",
              anchorRef: secondRef,
              placement: "bottom-start",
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
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    const anchor = await canvas.findByRole("dialog", { name: "First anchor" });
    await waitFor(() =>
      expect(
        within(anchor).getByRole("button", { name: "Next" }),
      ).toHaveFocus(),
    );
    expectLabelledByTitle(anchor, "First anchor");
    expect(canvas.queryByRole("button", { name: "First target" })).toBeNull();
    await userEvent.click(within(anchor).getByRole("button", { name: "Next" }));
    const second = await canvas.findByRole("dialog", { name: "Second anchor" });
    expectLabelledByTitle(second, "Second anchor");
    await waitFor(() => {
      expect(second).toHaveAttribute("data-side", "bottom");
      expect(second).toHaveAttribute("data-align", "start");
      const target = canvas.getByText("Second target").closest("button");
      if (!target) {
        throw new Error("Expected the second anchor button");
      }
      const beaconRect = getAnchorPart(
        second,
        "beacon",
      ).getBoundingClientRect();
      expect(beaconRect.top).toBeCloseTo(
        target.getBoundingClientRect().bottom,
        0,
      );
      // Default offset (4) + arrow height (8) between beacon and popup.
      expect(second.getBoundingClientRect().top).toBeCloseTo(
        beaconRect.bottom + 12,
        0,
      );
    });
    await userEvent.tab();
    expect(second.contains(document.activeElement)).toBe(true);
    await userEvent.tab({ shift: true });
    expect(second.contains(document.activeElement)).toBe(true);
    await userEvent.click(within(second).getByRole("button", { name: "Next" }));
    const last = await canvas.findByRole("dialog", { name: "Finished" });
    const closeButtons = within(last).getAllByRole("button", { name: "Close" });
    await waitFor(() =>
      expect(closeButtons[closeButtons.length - 1]).toHaveFocus(),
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
    const centerRef = useRef<HTMLButtonElement>(null);
    const topRef = useRef<HTMLButtonElement>(null);
    const steps: CoachStepItem[] = [
      {
        id: "right",
        type: "anchor",
        anchorRef: centerRef,
        beaconPlacement: "right",
        title: "Right beacon",
      },
      {
        id: "flipped",
        type: "anchor",
        anchorRef: topRef,
        beaconPlacement: "top",
        title: "Flipped popup",
      },
    ];
    return (
      <>
        <Button
          ref={centerRef}
          style={{ position: "fixed", top: "50%", left: "30%" }}
        >
          Center target
        </Button>
        <Button
          ref={topRef}
          style={{ position: "fixed", top: "48px", left: "50%" }}
        >
          Top target
        </Button>
        <Coach defaultOpen steps={steps} translations={translations} />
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

export const OverrideOneStep: Story = {
  args: {
    open: false,
    onOpenChange: fn(),
    steps: dialogSteps,
    renderStep: (step, { index }) => {
      if (step.id !== "features") {
        return undefined;
      }
      return (
        <Coach.Step>
          <Coach.Title id="custom-step-title">Custom {step.title}</Coach.Title>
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
        </Coach.Step>
      );
    },
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));
    const custom = await canvas.findByRole("dialog", {
      name: "Custom Features",
    });
    expect(custom).toHaveAttribute("aria-labelledby", "custom-step-title");
    expect(within(custom).getByText("Custom layout for step 2")).toBeVisible();
    expect(within(custom).getByText("2 av 3")).toBeVisible();
    await userEvent.click(
      within(custom).getByRole("button", { name: "Continue" }),
    );
    await canvas.findByRole("dialog", { name: "Finished" });
  },
};

export const NullStepContent: Story = {
  args: {
    open: false,
    steps: dialogSteps,
    renderStep: () => null,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    expect(canvas.queryByRole("dialog")).toBeNull();
    expect(canvas.queryByText("Welcome")).toBeNull();
    expect(canvas.getByRole("button", { name: "Start tour" })).toBeVisible();
  },
};

export const SingleStep: Story = {
  args: {
    steps: [
      {
        id: "announcement",
        type: "dialog",
        title: "Announcement",
        description: "This tour has one step.",
      },
    ],
    open: false,
    onOpenChange: fn(),
    onFinish: fn(),
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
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
    const closeButtons = within(popup).getAllByRole("button", {
      name: "Close",
    });
    await waitFor(() =>
      expect(closeButtons[closeButtons.length - 1]).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Start tour" })).toHaveFocus(),
    );
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
    expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const reopened = await canvas.findByRole("dialog", {
      name: "Announcement",
    });
    const finishButtons = within(reopened).getAllByRole("button", {
      name: "Close",
    });
    await userEvent.click(finishButtons[finishButtons.length - 1]);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenCalledTimes(2);
  },
};

export const DisabledNextInitialFocus: StoryObj<{ loading: boolean }> = {
  args: {
    loading: false,
  },
  render: ({ loading }) => (
    <Tour
      steps={dialogSteps}
      renderStep={({ title }) => (
        <Coach.Step>
          <Coach.Title>{title}</Coach.Title>
          <Coach.Footer>
            <Coach.CloseTrigger>
              <Button>Close</Button>
            </Coach.CloseTrigger>
            <Coach.NextTrigger>
              <Button aria-label="Next" disabled={!loading} loading={loading}>
                Next
              </Button>
            </Coach.NextTrigger>
          </Coach.Footer>
        </Coach.Step>
      )}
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
    await userEvent.keyboard("{ArrowRight}");
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBe(popup);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(launcher).toHaveFocus());
  },
};

export const LoadingNextInitialFocus: StoryObj<{ loading: boolean }> = {
  ...DisabledNextInitialFocus,
  args: {
    loading: true,
  },
  play: DisabledNextInitialFocus.play,
};

export const SingleStepRenderStep: Story = {
  args: {
    steps: [
      {
        id: "illustration",
        type: "dialog",
        title: "Default title",
        description: "Default description",
        image: <svg role="img" aria-label="Illustration" />,
      },
    ],
    open: false,
    onOpenChange: fn(),
    renderStep: ({ title, description, image }, { defaultContent }) => (
      <Coach.Step>
        <p>Before default content</p>
        {defaultContent}
        <p>
          Received: {title}, {description}
        </p>
        {image}
      </Coach.Step>
    ),
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const popup = await canvas.findByRole("dialog", { name: "Default title" });
    expect(within(popup).getByText("Before default content")).toBeVisible();
    expect(
      within(popup).getByText("Received: Default title, Default description"),
    ).toBeVisible();
    expect(
      within(popup).getAllByRole("img", { name: "Illustration" }),
    ).toHaveLength(2);
  },
};

export const SingleAnchorWithRenderStep: StoryObj<
  Pick<CoachProps, "onFinish" | "onOpenChange">
> = {
  args: {
    onFinish: fn(),
    onOpenChange: fn(),
  },
  render: (args) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button ref={anchorRef}>Target</Button>
        <Tour
          open={false}
          onOpenChange={args.onOpenChange}
          onFinish={args.onFinish}
          steps={[
            {
              id: "custom",
              type: "anchor",
              anchorRef,
              title: "Unused title",
              "aria-labelledby": "custom-anchor-label",
            },
          ]}
          renderStep={() => (
            <Coach.Step>
              <Coach.Title>Custom title</Coach.Title>
              <Coach.Description id="custom-anchor-label">
                Custom accessible name
              </Coach.Description>
              <Coach.Footer>
                <Coach.NextTrigger>
                  <Button>Done</Button>
                </Coach.NextTrigger>
              </Coach.Footer>
            </Coach.Step>
          )}
        />
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const popup = await canvas.findByRole("dialog", {
      name: "Custom accessible name",
    });
    expect(
      within(popup).getByRole("heading", { name: "Custom title" }),
    ).toBeVisible();
    expect(within(popup).queryByText("Unused title")).toBeNull();
    expect(args.onFinish).not.toHaveBeenCalled();
    expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(within(popup).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

async function expectBeaconOnTopEndCorner(
  beacon: HTMLElement,
  anchor: HTMLElement,
) {
  await waitFor(() => {
    const anchorRect = anchor.getBoundingClientRect();
    const beaconRect = beacon.getBoundingClientRect();
    expect(
      Math.abs(beaconRect.left + beaconRect.width / 2 - anchorRect.right),
    ).toBeLessThan(1);
    expect(
      Math.abs(beaconRect.top + beaconRect.height / 2 - anchorRect.top),
    ).toBeLessThan(1);
  });
}

export const Beacon: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const customRef = useRef<HTMLButtonElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    return (
      <Coach
        steps={helpSteps}
        translations={{ ...translations, openCoach: "Show help" }}
      >
        <Button ref={anchorRef}>Target action</Button>
        <Coach.Beacon anchorRef={anchorRef} />
        <Button ref={customRef}>Other action</Button>
        <Coach.Beacon anchorRef={customRef} aria-label="Custom help" />
        <span id="beacon-label" ref={labelRef}>
          Help for target action
        </span>
        <Coach.Beacon anchorRef={labelRef} aria-labelledby="beacon-label" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole("button", { name: "Target action" });
    const beacon = await canvas.findByRole("button", { name: "Show help" });
    expect(beacon).toHaveAttribute("aria-haspopup", "dialog");
    await expectBeaconOnTopEndCorner(beacon, target);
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

export const ControlledBeacon: Story = {
  args: {
    open: false,
    steps: dialogSteps,
    onOpenChange: fn(),
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <Coach
        {...args}
        open={open}
        onOpenChange={(nextOpen) => {
          args.onOpenChange?.(nextOpen);
          setOpen(nextOpen);
        }}
        translations={translations}
      >
        <Button ref={anchorRef}>Target action</Button>
        <Coach.Beacon anchorRef={anchorRef} aria-label="Start tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Start tour" }),
    );
    expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const popup = await canvas.findByRole("dialog", { name: "Finished" });
    const closeButtons = within(popup).getAllByRole("button", {
      name: "Close",
    });
    await userEvent.click(closeButtons[closeButtons.length - 1]);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
  },
};

export const DefaultOpenResumesStep: Story = {
  args: {
    steps: dialogSteps,
    defaultOpen: true,
    resetOnClose: false,
    onOpenChange: fn(),
  },
  render: (args) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <Coach {...args} translations={translations}>
        <Button ref={anchorRef}>Target action</Button>
        <Coach.Beacon anchorRef={anchorRef} aria-label="Resume tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(
      within(second).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(canvas.getByRole("button", { name: "Resume tour" }));
    expect(
      await canvas.findByRole("dialog", { name: "Features" }),
    ).toBeVisible();
  },
};

export const DisabledBeacon: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <Coach steps={helpSteps} translations={translations}>
        <Button ref={anchorRef}>Target action</Button>
        <Coach.Beacon anchorRef={anchorRef} disabled aria-label="Show help" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole("button", { name: "Target action" });
    expect(
      await canvas.findByRole("button", { name: "Show help" }),
    ).toBeDisabled();
    await userEvent.click(target);
    expect(canvas.queryByRole("dialog")).toBeNull();
  },
};

export const BeaconFocusFallback: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [finished, setFinished] = useState(false);
    return (
      <Coach
        steps={helpSteps}
        translations={translations}
        onFinish={() => setFinished(true)}
      >
        <Button ref={anchorRef}>Target action</Button>
        {!finished && (
          <Coach.Beacon anchorRef={anchorRef} aria-label="Show help" />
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
    const closeButtons = within(popup).getAllByRole("button", {
      name: "Close",
    });
    await userEvent.click(closeButtons[closeButtons.length - 1]);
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

export const BeaconWithCustomStep: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <Coach
        steps={[
          {
            id: "custom",
            type: "anchor",
            anchorRef,
            title: "Default title",
            description: "Default description",
          },
        ]}
        renderStep={({ title, description }) => (
          <Coach.Step>
            <Coach.Title>{title}</Coach.Title>
            <Coach.Description>{description}</Coach.Description>
            <Coach.Footer>
              <Coach.CloseTrigger>
                <Button>Done</Button>
              </Coach.CloseTrigger>
            </Coach.Footer>
          </Coach.Step>
        )}
      >
        <Button ref={anchorRef}>Target</Button>
        <Coach.Beacon anchorRef={anchorRef} aria-label="Show help" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole("button", { name: "Target" });
    const beacon = await canvas.findByRole("button", { name: "Show help" });
    expect(canvas.queryByText("Default description")).toBeNull();
    await userEvent.click(beacon);
    const popup = await canvas.findByRole("dialog", { name: "Default title" });
    expect(within(popup).getByText("Default description")).toBeVisible();
    await userEvent.click(within(popup).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(canvas.getByRole("button", { name: "Target" })).toBe(target);
    await waitFor(() => expect(beacon).toHaveFocus());
    await userEvent.click(beacon);
    await canvas.findByRole("dialog", { name: "Default title" });
  },
};

export const AnchorInsideModal: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    return (
      <Modal open onClose={() => {}} header={{ heading: "Outer modal" }}>
        <Modal.Body>
          <Coach
            steps={[
              {
                id: "modal",
                type: "anchor",
                anchorRef,
                title: "Modal anchor",
                description: "Anchored inside a modal",
              },
            ]}
            translations={translations}
          >
            <Button ref={anchorRef}>Modal target</Button>
            <Coach.Beacon anchorRef={anchorRef} aria-label="Start tour" />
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
    await expectBeaconOnTopEndCorner(
      beacon,
      within(modal).getByRole("button", { name: "Modal target" }),
    );
    await userEvent.click(beacon);
    const popup = await within(modal).findByRole("dialog", {
      name: "Modal anchor",
    });
    expect(modal.contains(popup)).toBe(true);
    const closeButtons = within(popup).getAllByRole("button", {
      name: "Close",
    });
    await waitFor(() =>
      expect(closeButtons[closeButtons.length - 1]).toHaveFocus(),
    );
    await userEvent.click(closeButtons[closeButtons.length - 1]);
    await waitFor(() =>
      expect(
        within(modal).queryByRole("dialog", { name: "Modal anchor" }),
      ).toBeNull(),
    );
    await waitFor(() => expect(beacon).toHaveFocus());
  },
};

export const MissingAnchorFallback: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const missingRef = useRef<HTMLButtonElement>(null);

    return (
      <Coach
        translations={translations}
        steps={[
          {
            id: "valid",
            type: "anchor",
            anchorRef,
            title: "Valid anchor",
          },
          {
            id: "missing",
            type: "anchor",
            anchorRef: missingRef,
            title: "Missing anchor",
          },
        ]}
      >
        <Button ref={anchorRef}>Target</Button>
        <Coach.Beacon anchorRef={anchorRef} aria-label="Start tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const beacon = await canvas.findByRole("button", { name: "Start tour" });
    await userEvent.click(beacon);

    const first = await canvas.findByRole("dialog", { name: "Valid anchor" });
    expect(first).toHaveAttribute("data-side");
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));

    const fallback = await canvas.findByRole("dialog", {
      name: "Missing anchor",
    });
    expect(fallback).not.toHaveAttribute("data-side");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());

    await userEvent.click(beacon);
    await canvas.findByRole("dialog", { name: "Valid anchor" });
  },
};

export const DynamicAnchorMountAndUnmount: StoryObj = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const beaconAnchorRef = useRef<HTMLButtonElement>(null);
    const [mounted, setMounted] = useState(false);

    return (
      <>
        <Button ref={beaconAnchorRef}>Help</Button>
        {mounted && <Button ref={anchorRef}>Dynamic target</Button>}
        <Coach
          steps={[
            { id: "dynamic", type: "anchor", anchorRef, title: "Dynamic step" },
          ]}
          translations={translations}
          renderStep={({ title }) => (
            <Coach.Step>
              <Coach.Title>{title}</Coach.Title>
              <Coach.Footer>
                <Button onClick={() => setMounted((prev) => !prev)}>
                  Toggle target
                </Button>
                <Coach.CloseTrigger>
                  <Button>Close</Button>
                </Coach.CloseTrigger>
              </Coach.Footer>
            </Coach.Step>
          )}
        >
          <Coach.Beacon anchorRef={beaconAnchorRef} aria-label="Start tour" />
        </Coach>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Start tour" }),
    );

    const fallback = await canvas.findByRole("dialog", {
      name: "Dynamic step",
    });
    expect(fallback).not.toHaveAttribute("data-side");

    await userEvent.click(
      within(fallback).getByRole("button", { name: "Toggle target" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("dialog", { name: "Dynamic step" }),
      ).toHaveAttribute("data-side"),
    );

    const anchored = canvas.getByRole("dialog", { name: "Dynamic step" });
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
  },
};
