import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useRef } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "../button";
import { Modal } from "./index";

const onParentKeyDown = fn();

const meta: Meta<typeof Modal> = {
  title: "ds-react/Modal/Tests",
  component: Modal,
  parameters: {
    chromatic: { disable: true },
  },
  args: {
    "aria-label": "Keyboard events",
    onKeyDown: fn((event: React.KeyboardEvent<HTMLDialogElement>) => {
      if (event.shiftKey) {
        event.preventDefault();
      }
    }),
  },
  render: function Render(args) {
    const ref = useRef<HTMLDialogElement>(null);

    return (
      // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Observes bubbling without adding an interactive parent.
      <div onKeyDown={onParentKeyDown}>
        <Button onClick={() => ref.current?.showModal()}>Open modal</Button>
        <Modal {...args} ref={ref}>
          <Modal.Body>
            <Button onClick={() => ref.current?.close()}>Close modal</Button>
          </Modal.Body>
        </Modal>
      </div>
    );
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const KeyboardEvents: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const doc = canvasElement.ownerDocument;
    const body = within(doc.body);
    const isScrollLocked = () =>
      [doc.documentElement, doc.body].some(
        (element) => getComputedStyle(element).overflowY === "hidden",
      );

    expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    expect(isScrollLocked()).toBe(false);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const dialog = body.getByRole("dialog", { name: "Keyboard events" });
    await waitFor(() => expect(isScrollLocked()).toBe(true));

    onParentKeyDown.mockClear();
    fireEvent.keyDown(dialog, { key: "a" });
    expect(args.onKeyDown).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: "a" }),
    );
    expect(onParentKeyDown).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dialog, { key: "Escape", shiftKey: true });
    expect(args.onKeyDown).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: "Escape", defaultPrevented: true }),
    );
    expect(onParentKeyDown).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(args.onKeyDown).toHaveBeenLastCalledWith(
      expect.objectContaining({ key: "Escape", defaultPrevented: false }),
    );
    expect(onParentKeyDown).toHaveBeenCalledTimes(1);

    await userEvent.click(body.getByRole("button", { name: "Close modal" }));
    expect(dialog).not.toBeVisible();
    await waitFor(() => expect(isScrollLocked()).toBe(false));
  },
};

export const KeyboardEventsWithPortal: Story = {
  ...KeyboardEvents,
  args: { portal: true },
};
