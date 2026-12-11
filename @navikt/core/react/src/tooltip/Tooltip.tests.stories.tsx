import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Provider } from "../provider";
import Tooltip from "./Tooltip";

export default {
  title: "ds-react/Tooltip/tests",
  component: Tooltip,
  parameters: {
    chromatic: { disable: true },
  },
  decorators: [
    (Story) => {
      const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
      return (
        <Provider rootElement={anchorEl ?? undefined}>
          <div ref={setAnchorEl}>
            <Story />
          </div>
        </Provider>
      );
    },
  ],
} satisfies Meta<typeof Tooltip>;

type Story = StoryObj<typeof Tooltip>;

export const OpenOnFocus: Story = {
  render: () => (
    <Tooltip content="Hello World">
      <button type="button">Hello World</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button");

    await button.focus();
    const tooltip = canvas.getByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());
  },
};

export const CloseOnFocusLoss: Story = {
  render: () => (
    <div>
      <Tooltip content="Hello World">
        <button type="button">Hello World</button>
      </Tooltip>
      <button type="button">Outside button</button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button", { name: "Hello World" });

    await button.focus();
    const tooltip = canvas.getByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());

    await userEvent.tab();
    await waitFor(() => expect(tooltip).not.toBeVisible());
  },
};

export const HideOnOutsideClick: Story = {
  render: () => (
    <Tooltip content="Hello World" defaultOpen>
      <button type="button">Hello World</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const tooltip = canvas.getByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());

    await userEvent.click(document.body);
    await waitFor(() => expect(tooltip).not.toBeVisible());
  },
};

export const HideOnEscape: Story = {
  render: () => (
    <Tooltip content="Hello World" defaultOpen>
      <button type="button">Hello World</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const tooltip = canvas.getByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltip).not.toBeVisible());
  },
};

export const HideWhenAnchorScrollsOutOfView: Story = {
  render: () => (
    <div
      role="region"
      aria-label="Scrollable content"
      style={{ height: 100, overflow: "auto" }}
    >
      <div style={{ height: 300 }}>
        <Tooltip content="Hello World" open>
          <button type="button">Hello World</button>
        </Tooltip>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scrollRegion = canvas.getByRole("region", {
      name: "Scrollable content",
    });
    const tooltip = await canvas.findByRole("tooltip");
    await expect(tooltip).toBeVisible();

    scrollRegion.scrollTop = 100;
    await waitFor(() => expect(tooltip).not.toBeVisible());

    scrollRegion.scrollTop = 0;
    await waitFor(() => expect(tooltip).toBeVisible());
  },
};

export const KeepOpenOnTooltipClick: Story = {
  render: () => (
    <Tooltip content="Hello World" defaultOpen>
      <button type="button">Hello World</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const tooltip = canvas.getByRole("tooltip");
    await waitFor(() => expect(tooltip).toBeVisible());

    await userEvent.click(tooltip);
    await waitFor(() => expect(tooltip).toBeVisible());
  },
};

export const OpenDelay: Story = {
  render: () => (
    <Tooltip content="Hello World" delay={300}>
      <button type="button">Hello World</button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button");

    await userEvent.hover(button);

    await waitFor(
      () => expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument(),
      { timeout: 250 },
    );
    await waitFor(() => expect(canvas.getByRole("tooltip")).toBeVisible(), {
      timeout: 1000,
    });
  },
};
