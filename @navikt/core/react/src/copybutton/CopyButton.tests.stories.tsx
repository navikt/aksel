import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CopyButton } from "./index";

const meta: Meta<typeof CopyButton> = {
  title: "ds-react/CopyButton/Tests",
  component: CopyButton,
  parameters: {
    chromatic: { disable: true },
  },
  render: (args) => <CopyButton {...args} />,
  args: {
    copyText: "Aksel",
    clipboardItem: () =>
      new ClipboardItem({ "text/plain": "Aksel", "text/html": "<b>Aksel</b>" }),
    text: "Kopier",
    onActiveChange: fn(),
  },
};

export default meta;

type Story = StoryObj<typeof CopyButton>;

const clipboard = {
  write: fn<(items: ClipboardItem[]) => Promise<void>>(),
  writeText: fn<(text: string) => Promise<void>>(),
};
const prompt = fn<typeof window.prompt>(() => null);

function tick() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

/* navigator.clipboard is read-only, so the mock is added directly on navigator and deleted afterwards to restore the real clipboard */
function mockClipboard(succeeds: { write: boolean; writeText: boolean }) {
  return () => {
    const result = (success: boolean) => () =>
      success ? Promise.resolve() : Promise.reject(new Error("Not allowed"));

    clipboard.write.mockImplementation(result(succeeds.write));
    clipboard.writeText.mockImplementation(result(succeeds.writeText));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: clipboard,
    });

    const originalPrompt = window.prompt;
    window.prompt = prompt;

    return () => {
      Reflect.deleteProperty(navigator, "clipboard");
      window.prompt = originalPrompt;
    };
  };
}

export const CopiesClipboardItem: Story = {
  beforeEach: mockClipboard({ write: true, writeText: false }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Kopier" }));

    expect(
      await canvas.findByRole("button", { name: "Kopiert!" }),
    ).toBeVisible();
    expect(args.onActiveChange).toHaveBeenCalledWith(true);
    expect(clipboard.writeText).not.toHaveBeenCalled();

    const [item] = clipboard.write.mock.calls[0][0];
    expect(item.types).toEqual(["text/plain", "text/html"]);
    expect(await (await item.getType("text/html")).text()).toBe("<b>Aksel</b>");
    expect(await (await item.getType("text/plain")).text()).toBe("Aksel");
  },
};

/* Copies only copyText when the browser can't write the ClipboardItem */
export const FallsBackToPlainText: Story = {
  beforeEach: mockClipboard({ write: false, writeText: true }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Kopier" }));

    expect(
      await canvas.findByRole("button", { name: "Kopiert!" }),
    ).toBeVisible();
    expect(args.onActiveChange).toHaveBeenCalledWith(true);
    expect(clipboard.write).toHaveBeenCalledOnce();
    expect(clipboard.writeText).toHaveBeenCalledWith("Aksel");
  },
};

/* Cancelling the manual copy prompt should not show the copied confirmation */
export const NoConfirmationWhenCopyFails: Story = {
  beforeEach: mockClipboard({ write: false, writeText: false }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Kopier" }));

    await waitFor(() =>
      expect(prompt).toHaveBeenCalledWith(expect.any(String), "Aksel"),
    );
    await tick();
    expect(canvas.getByRole("button", { name: "Kopier" })).toBeVisible();
    expect(args.onActiveChange).not.toHaveBeenCalled();
  },
};
