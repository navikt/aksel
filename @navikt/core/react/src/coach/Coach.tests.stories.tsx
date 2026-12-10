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
  { id: "welcome", type: "dialog", title: "Welcome" },
  { id: "features", type: "dialog", title: "Features" },
  { id: "finished", type: "dialog", title: "Finished" },
];

const helpSteps: CoachStepItem[] = [
  { id: "help", type: "dialog", title: "Help" },
];

function Tour({
  acceptChanges = true,
  acceptClose = true,
  ...props
}: CoachProps & { acceptChanges?: boolean; acceptClose?: boolean }) {
  const [activeStep, setActiveStep] = useState<number | null>(
    props.activeStep !== undefined
      ? props.activeStep
      : (props.defaultActiveStep ?? null),
  );
  const requestActiveStepChange = (nextStep: number | null) => {
    if (acceptChanges && (nextStep !== null || acceptClose)) {
      setActiveStep(nextStep);
    }
    props.onActiveStepChange?.(nextStep);
  };

  return (
    <>
      <Button onClick={() => requestActiveStepChange(0)}>Start tour</Button>
      <Coach
        {...props}
        activeStep={activeStep}
        translations={translations}
        onActiveStepChange={requestActiveStepChange}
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

function CustomKeyboardStep({
  title,
  isFirst,
  isLast,
}: {
  title: React.ReactNode;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <>
      <Coach.Title>{title}</Coach.Title>
      <Coach.Progress />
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

function StatefulCustomStep({
  title,
  revision,
  onRerender,
}: {
  title: string;
  revision: number;
  onRerender: () => void;
}) {
  const [value, setValue] = useState("");

  return (
    <>
      <Coach.Title>{title}</Coach.Title>
      <label>
        Favorite color
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <Coach.Footer>
        <Button onClick={onRerender}>Rerender parent ({revision})</Button>
        <Coach.CloseTrigger>
          <Button>Close</Button>
        </Coach.CloseTrigger>
      </Coach.Footer>
    </>
  );
}

function ContextUpdateStep({
  index,
  totalSteps,
  isFirst,
  isLast,
  onRemoveLastStep,
}: {
  index: number;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  onRemoveLastStep: () => void;
}) {
  return (
    <>
      <Coach.Title>Step {index + 1}</Coach.Title>
      <p>
        index: {index}, total: {totalSteps}, first: {String(isFirst)}, last:{" "}
        {String(isLast)}
      </p>
      {totalSteps > 2 && (
        <Button onClick={onRemoveLastStep}>Remove last step</Button>
      )}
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

export const UncontrolledNavigation: Story = {
  args: {
    onFinish: fn(),
    onActiveStepChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Coach
        {...args}
        activeStep={undefined}
        defaultActiveStep={null}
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
    const finishButton = within(last).getByRole("button", { name: "Finish" });
    await waitFor(() => expect(finishButton).toHaveFocus());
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
    await waitFor(() =>
      expect(
        within(lastAgain).getByRole("button", { name: "Finish" }),
      ).toHaveFocus(),
    );
    expect(args.onFinish).not.toHaveBeenCalled();
    await userEvent.click(
      within(lastAgain).getByRole("button", { name: "Finish" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Start tour" })).toHaveFocus(),
    );
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(1, 0);
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(2, 1);
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(3, 0);
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(8, null);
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
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(14);
  },
};

export const ShrinkingSteps: Story = {
  args: {
    steps: dialogSteps,
  },
  render: () => {
    const [steps, setSteps] = useState(dialogSteps);
    const stepsWithContent = steps.map((step) =>
      step.id === "features"
        ? {
            ...step,
            content: (
              <>
                <Coach.Title>{step.title}</Coach.Title>
                <Coach.Progress />
                <p>{step.id.toUpperCase()}</p>
                <Coach.Footer>
                  <Coach.PreviousTrigger>
                    <Button variant="secondary">Previous</Button>
                  </Coach.PreviousTrigger>
                  <Coach.NextTrigger>
                    <Button>Next</Button>
                  </Coach.NextTrigger>
                  <Button onClick={() => setSteps(dialogSteps.slice(0, 1))}>
                    Remove active step
                  </Button>
                </Coach.Footer>
              </>
            ),
          }
        : step,
    );
    return (
      <>
        <Button onClick={() => setSteps(dialogSteps)}>Restore steps</Button>
        <Coach activeStep={1} steps={stepsWithContent} />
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
    activeStep: null,
    onActiveStepChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(
      within(second).getByRole("button", { name: "Previous" }),
    );
    await canvas.findByRole("dialog", { name: "Welcome" });
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(0);
  },
};

export const ControlledStepDoesNotAdvanceItself: Story = {
  args: {
    activeStep: 0,
    onActiveStepChange: fn(),
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} acceptChanges={false} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.click(within(popup).getByRole("button", { name: "Next" }));
    expect(args.onActiveStepChange).toHaveBeenCalledWith(1);
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();
    expect(canvas.queryByRole("dialog", { name: "Features" })).toBeNull();
  },
};

export const ControlledCloseDoesNotResetStep: Story = {
  args: {
    activeStep: 1,
    steps: dialogSteps,
    onActiveStepChange: fn(),
    onFinish: fn(),
  },
  render: (args) => <Tour {...args} acceptClose={false} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(within(second).getByRole("button", { name: "Next" }));
    const last = await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.click(within(last).getByRole("button", { name: "Finish" }));

    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(canvas.getByRole("dialog", { name: "Finished" })).toBe(last);
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(1, 2);
    expect(args.onActiveStepChange).toHaveBeenNthCalledWith(2, null);
  },
};

export const DefaultStep: Story = {
  args: {
    steps: dialogSteps,
    defaultActiveStep: 1,
  },
  render: (args) => <Tour {...args} />,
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
DefaultStep.storyName = "Default active step";

export const KeyboardNavigation: Story = {
  args: {
    activeStep: null,
    onActiveStepChange: fn(),
    onFinish: fn(),
    steps: dialogSteps,
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowLeft}");
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(1);
    expect(canvas.getByRole("dialog", { name: "Welcome" })).toBeVisible();

    await userEvent.keyboard("{ArrowRight}");
    await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.keyboard("{ArrowLeft}");
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.keyboard("{ArrowRight}");
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(5);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(6);
    await userEvent.keyboard("{ArrowRight}{Escape}");
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(6);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const KeyboardNavigationInCustomContent: Story = {
  args: {
    activeStep: null,
    onActiveStepChange: fn(),
    steps: dialogSteps.map((step) => ({
      ...step,
      content: ({ isFirst, isLast }: CoachStepContentContext) => (
        <CustomKeyboardStep
          title={step.title}
          isFirst={isFirst}
          isLast={isLast}
        />
      ),
    })),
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
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(1);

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
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
  },
};

export const AnchorKeyboardNavigationInCustomContent: Story = {
  ...KeyboardNavigationInCustomContent,
  play: KeyboardNavigationInCustomContent.play,
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          {...args}
          steps={args.steps.map((step) => ({
            ...step,
            type: "anchor" as const,
            anchorEl,
          }))}
        />
      </>
    );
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
          <Popover.Content>Nested help content</Popover.Content>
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
    activeStep: null,
    onActiveStepChange: fn(),
    onFinish: fn(),
    steps: [dialogSteps[0], dialogSteps[2]].map((step) => ({
      ...step,
      content: ({ isFirst, isLast }: CoachStepContentContext) => (
        <NestedEscapeContent
          title={step.title}
          isFirst={isFirst}
          isLast={isLast}
        />
      ),
    })),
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
      expect(args.onActiveStepChange).toHaveBeenCalledTimes(
        title === "Welcome" ? 1 : 2,
      );

      await userEvent.click(
        within(popup).getByRole("textbox", { name: "Handles Escape" }),
      );
      await userEvent.keyboard("{Escape}");
      expect(popup).toBeVisible();
      expect(args.onActiveStepChange).toHaveBeenCalledTimes(
        title === "Welcome" ? 1 : 2,
      );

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
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(3);
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const AnchorNestedEscape: Story = {
  ...NestedEscape,
  play: NestedEscape.play,
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          {...args}
          steps={args.steps.map((step) => ({
            ...step,
            type: "anchor" as const,
            anchorEl,
          }))}
        />
      </>
    );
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
          activeStep={null}
          onActiveStepChange={fn()}
          steps={[
            dialogSteps[0],
            {
              id: "first-anchor",
              type: "anchor",
              anchorEl: firstEl,
              title: "First anchor",
            },
            {
              id: "second-anchor",
              type: "anchor",
              anchorEl: secondEl,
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
        type: "anchor",
        anchorEl: centerEl,
        beaconPlacement: "right",
        title: "Right beacon",
      },
      {
        id: "flipped",
        type: "anchor",
        anchorEl: topEl,
        beaconPlacement: "top",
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
          defaultActiveStep={0}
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

export const OverrideOneStep: Story = {
  args: {
    activeStep: null,
    onActiveStepChange: fn(),
    steps: dialogSteps.map((step) =>
      step.id === "features"
        ? {
            ...step,
            content: ({ index }: CoachStepContentContext) => (
              <>
                <Coach.Title id="custom-step-title">
                  Custom {step.title}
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
          }
        : step,
    ),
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

export const EmptyContentFallsBackToDefaultLayout: Story = {
  args: {
    activeStep: null,
    steps: [
      {
        id: "null-direct",
        type: "dialog",
        title: "Null fallback",
        content: null,
      },
      {
        id: "undefined-direct",
        type: "dialog",
        title: "Undefined fallback",
        content: undefined,
      },
      {
        id: "false-direct",
        type: "dialog",
        title: "False fallback",
        content: false,
      },
      {
        id: "true-callback",
        type: "dialog",
        title: "True callback fallback",
        content: () => true,
      },
      {
        id: "null-callback",
        type: "dialog",
        title: "Null callback fallback",
        content: () => null,
      },
      {
        id: "undefined-callback",
        type: "dialog",
        title: "Undefined callback fallback",
        content: () => undefined,
      },
      {
        id: "true-direct",
        type: "dialog",
        title: "True direct fallback",
        content: true,
      },
    ],
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    for (const [index, title] of [
      "Null fallback",
      "Undefined fallback",
      "False fallback",
      "True callback fallback",
      "Null callback fallback",
      "Undefined callback fallback",
      "True direct fallback",
    ].entries()) {
      const popup = await canvas.findByRole("dialog", { name: title });
      expect(within(popup).getByText(`${index + 1} av 7`)).toBeVisible();
      const buttonName = index === 6 ? "Finish" : "Next";
      const buttons = within(popup).getAllByRole("button", {
        name: buttonName,
      });
      await userEvent.click(buttons[buttons.length - 1]);
    }
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
  },
};

export const ContextUpdatesWhenStepsChange: StoryObj = {
  render: () => {
    const [includeLastStep, setIncludeLastStep] = useState(true);
    const steps: CoachStepItem[] = [0, 1, 2]
      .slice(0, includeLastStep ? 3 : 2)
      .map((index) => ({
        id: `step-${index}`,
        type: "dialog" as const,
        content: (context: CoachStepContentContext) => (
          <ContextUpdateStep
            {...context}
            onRemoveLastStep={() => setIncludeLastStep(false)}
          />
        ),
      }));

    return <Coach activeStep={1} steps={steps} translations={translations} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", { name: "Step 2" });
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

export const CallbackIdentityPreservesState: StoryObj = {
  render: () => {
    const [revision, setRevision] = useState(0);

    return (
      <Coach
        activeStep={0}
        steps={[
          {
            id: "stateful",
            type: "dialog",
            content: () => (
              <StatefulCustomStep
                title="Stateful content"
                revision={revision}
                onRerender={() => setRevision((value) => value + 1)}
              />
            ),
          },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const popup = await canvas.findByRole("dialog", {
      name: "Stateful content",
    });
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
    activeStep: null,
    onActiveStepChange: fn(),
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
    const finishButton = within(popup).getByRole("button", { name: "Finish" });
    await waitFor(() => expect(finishButton).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Start tour" })).toHaveFocus(),
    );
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
    expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const reopened = await canvas.findByRole("dialog", {
      name: "Announcement",
    });
    await userEvent.click(
      within(reopened).getByRole("button", { name: "Finish" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(4);
  },
};

export const DisabledNextInitialFocus: StoryObj<{ loading: boolean }> = {
  args: {
    loading: false,
  },
  render: ({ loading }) => (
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
                <Button aria-label="Next" disabled={!loading} loading={loading}>
                  Next
                </Button>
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

export const SingleStepCustomContent: Story = {
  args: {
    activeStep: null,
    onActiveStepChange: fn(),
    steps: [
      {
        id: "illustration",
        type: "dialog",
        title: "Default title",
        description: "Default description",
        image: <svg role="img" aria-label="Illustration" />,
        content: (
          <>
            <Coach.Title>Custom illustration layout</Coach.Title>
            <Coach.Description>
              The custom layout explicitly selects its content.
            </Coach.Description>
            <p>Custom-only content</p>
            <Coach.Image>
              <svg role="img" aria-label="Illustration" />
            </Coach.Image>
            <Coach.Footer>
              <Coach.NextTrigger>
                <Button>Done</Button>
              </Coach.NextTrigger>
            </Coach.Footer>
          </>
        ),
      },
    ],
  },
  render: (args) => <Tour {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    const popup = await canvas.findByRole("dialog", {
      name: "Custom illustration layout",
    });
    expect(within(popup).getByText("Custom-only content")).toBeVisible();
    expect(within(popup).queryByText("Default description")).toBeNull();
    expect(
      within(popup).getAllByRole("img", { name: "Illustration" }),
    ).toHaveLength(1);
  },
};

export const SingleAnchorWithCustomContent: StoryObj<
  Pick<CoachProps, "onFinish" | "onActiveStepChange">
> = {
  args: {
    onFinish: fn(),
    onActiveStepChange: fn(),
  },
  render: (args) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <>
        <Button ref={setAnchorEl}>Target</Button>
        <Tour
          activeStep={null}
          onActiveStepChange={args.onActiveStepChange}
          onFinish={args.onFinish}
          steps={[
            {
              id: "custom",
              type: "anchor",
              anchorEl,
              title: "Unused title",
              "aria-labelledby": "custom-anchor-label",
              content: (
                <>
                  <Coach.Title>Custom title</Coach.Title>
                  <Coach.Description id="custom-anchor-label">
                    Custom accessible name
                  </Coach.Description>
                  <Coach.Footer>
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
    const popup = await canvas.findByRole("dialog", {
      name: "Custom accessible name",
    });
    expect(
      within(popup).getByRole("heading", { name: "Custom title" }),
    ).toBeVisible();
    expect(within(popup).queryByText("Unused title")).toBeNull();
    expect(args.onFinish).not.toHaveBeenCalled();
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepChange).toHaveBeenCalledWith(0);
    await userEvent.click(within(popup).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onFinish).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(2);
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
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

export const ControlledBeacon: Story = {
  args: {
    activeStep: null,
    steps: dialogSteps,
    onActiveStepChange: fn(),
  },
  render: (args) => {
    const [activeStep, setActiveStep] = useState<number | null>(null);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Coach
        {...args}
        activeStep={activeStep}
        onActiveStepChange={(nextStep) => {
          args.onActiveStepChange?.(nextStep);
          setActiveStep(nextStep);
        }}
        translations={translations}
      >
        <Button ref={setAnchorEl}>Target action</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Start tour" }),
    );
    expect(args.onActiveStepChange).toHaveBeenCalledTimes(1);
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(0);
    await canvas.findByRole("dialog", { name: "Welcome" });
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const popup = await canvas.findByRole("dialog", { name: "Finished" });
    await userEvent.click(
      within(popup).getByRole("button", { name: "Finish" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);
    await userEvent.click(canvas.getByRole("button", { name: "Start tour" }));
    await canvas.findByRole("dialog", { name: "Welcome" });
  },
};

export const ControlledResume: Story = {
  args: {
    steps: dialogSteps,
    onActiveStepChange: fn(),
  },
  render: (args) => {
    const [activeStep, setActiveStep] = useState<number | null>(0);
    const [resumeStep, setResumeStep] = useState(0);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const handleActiveStepChange = (nextStep: number | null) => {
      args.onActiveStepChange?.(nextStep);
      if (nextStep === null) {
        setActiveStep(null);
      } else if (activeStep === null && nextStep === 0) {
        setActiveStep(resumeStep);
      } else {
        setActiveStep(nextStep);
        setResumeStep(nextStep);
      }
    };
    return (
      <Coach
        {...args}
        activeStep={activeStep}
        onActiveStepChange={handleActiveStepChange}
        translations={translations}
      >
        <Button ref={setAnchorEl}>Target action</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Resume tour" />
      </Coach>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const first = await canvas.findByRole("dialog", { name: "Welcome" });
    expect(args.onActiveStepChange).not.toHaveBeenCalled();
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));
    const second = await canvas.findByRole("dialog", { name: "Features" });
    await userEvent.click(
      within(second).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(args.onActiveStepChange).toHaveBeenLastCalledWith(null);

    await userEvent.click(canvas.getByRole("button", { name: "Resume tour" }));
    expect(
      await canvas.findByRole("dialog", { name: "Features" }),
    ).toBeVisible();
  },
};
ControlledResume.storyName = "Controlled resume";

export const BeaconFocusFallback: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [finished, setFinished] = useState(false);
    return (
      <Coach
        steps={helpSteps}
        translations={translations}
        onFinish={() => setFinished(true)}
      >
        <Button ref={setAnchorEl}>Target action</Button>
        {!finished && (
          <Coach.Beacon anchorEl={anchorEl} aria-label="Show help" />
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

export const BeaconWithCustomStep: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Coach
        steps={[
          {
            id: "custom",
            type: "anchor",
            anchorEl,
            title: "Default title",
            description: "Default description",
            content: (
              <>
                <Coach.Title>Custom title</Coach.Title>
                <Coach.Description>Custom description</Coach.Description>
                <Coach.Footer>
                  <Coach.CloseTrigger>
                    <Button>Done</Button>
                  </Coach.CloseTrigger>
                </Coach.Footer>
              </>
            ),
          },
        ]}
      >
        <Button ref={setAnchorEl}>Target</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Show help" />
      </Coach>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole("button", { name: "Target" });
    const beacon = await canvas.findByRole("button", { name: "Show help" });
    expect(canvas.queryByText("Default description")).toBeNull();
    await userEvent.click(beacon);
    const popup = await canvas.findByRole("dialog", { name: "Custom title" });
    expect(within(popup).getByText("Custom description")).toBeVisible();
    expect(within(popup).queryByText("Default description")).toBeNull();
    await userEvent.click(within(popup).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    expect(canvas.getByRole("button", { name: "Target" })).toBe(target);
    await waitFor(() => expect(beacon).toHaveFocus());
    await userEvent.click(beacon);
    await canvas.findByRole("dialog", { name: "Custom title" });
  },
};

export const AnchorInsideModal: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    return (
      <Modal open onClose={() => {}} header={{ heading: "Outer modal" }}>
        <Modal.Body>
          <Coach
            steps={[
              {
                id: "modal",
                type: "anchor",
                anchorEl,
                title: "Modal anchor",
                description: "Anchored inside a modal",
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
    await userEvent.click(beacon);
    const popup = await within(modal).findByRole("dialog", {
      name: "Modal anchor",
    });
    expect(modal.contains(popup)).toBe(true);
    await waitFor(() =>
      expect(
        within(popup).getByRole("button", { name: "Finish" }),
      ).toHaveFocus(),
    );
    await userEvent.click(
      within(popup).getByRole("button", { name: "Finish" }),
    );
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
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    return (
      <Coach
        translations={translations}
        steps={[
          {
            id: "valid",
            type: "anchor",
            anchorEl,
            title: "Valid anchor",
          },
          {
            id: "missing",
            type: "anchor",
            anchorEl: null,
            title: "Missing anchor",
          },
        ]}
      >
        <Button ref={setAnchorEl}>Target</Button>
        <Coach.Beacon anchorEl={anchorEl} aria-label="Start tour" />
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

// Owns its own mount state, so Coach's owner only re-renders through the ref callback.
const ChildOwnedTarget = React.forwardRef<
  () => void,
  { onAnchor: (element: HTMLButtonElement | null) => void }
>(({ onAnchor }, toggleRef) => {
  const [mounted, setMounted] = useState(false);
  useImperativeHandle(toggleRef, () => () => setMounted((prev) => !prev), []);

  return mounted ? <Button ref={onAnchor}>Dynamic target</Button> : null;
});

export const DynamicAnchorMountAndUnmount: StoryObj = {
  render: () => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [beaconAnchorEl, setBeaconAnchorEl] =
      useState<HTMLButtonElement | null>(null);
    const toggleTargetRef = useRef<() => void>(null);

    return (
      <>
        <Button ref={setBeaconAnchorEl}>Help</Button>
        <ChildOwnedTarget ref={toggleTargetRef} onAnchor={setAnchorEl} />
        <Coach
          steps={[
            {
              id: "dynamic",
              type: "anchor",
              anchorEl,
              title: "Dynamic step",
              content: (
                <>
                  <Coach.Title>Dynamic step</Coach.Title>
                  <Coach.Footer>
                    <Button onClick={() => toggleTargetRef.current?.()}>
                      Toggle target
                    </Button>
                    <Coach.CloseTrigger>
                      <Button>Close</Button>
                    </Coach.CloseTrigger>
                  </Coach.Footer>
                </>
              ),
            },
          ]}
          translations={translations}
        >
          <Coach.Beacon anchorEl={beaconAnchorEl} aria-label="Start tour" />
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
