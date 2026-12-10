import type { StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ReadMore } from ".";
import { VStack } from "../primitives/stack";

export default {
  title: "ds-react/ReadMore/Tests",
  component: ReadMore,
  parameters: { chromatic: { disable: true } },
};

type Story = StoryObj<typeof ReadMore>;

// Play tests run in a real browser against the compiled stylesheet, so
// computed styles are resolved values: an open chevron reports a matrix
// transform, a closed one reports "none", and variant backgrounds resolve
// their tokens. These are the regression tests for #5672: the nested
// ReadMore must not inherit its parent's visual state or variant. The icon
// rotates over a 100ms transition, so post-click transform assertions wait
// for it to settle instead of reading it mid-transition.
const iconOf = (button: Element) =>
  button.querySelector(".aksel-read-more__expand-icon") as HTMLElement;
const contentOf = (root: Element) =>
  root.querySelector(":scope > .aksel-read-more__content") as HTMLElement;
const buttonOf = (root: Element) =>
  root.querySelector(":scope > .aksel-read-more__button") as HTMLElement;
const transformOf = (button: Element) =>
  getComputedStyle(iconOf(button)).transform;
const backgroundOf = (button: Element) =>
  getComputedStyle(button).backgroundColor;
// A ghost button has no background of its own, so it stays transparent;
// a moderate button resolves its token to a real color.
const TRANSPARENT = "rgba(0, 0, 0, 0)";

export const NestedChevron: Story = {
  render: () => (
    <ReadMore header="Parent" defaultOpen>
      <p>Parent content</p>
      <ReadMore header="Child">
        <p>Child content</p>
      </ReadMore>
    </ReadMore>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const parentButton = canvas.getByRole("button", { name: "Parent" });
    const childButton = canvas.getByRole("button", { name: "Child" });

    await step(
      "Closed child chevron stays flat while only the parent is open",
      async () => {
        expect(parentButton).toHaveAttribute("aria-expanded", "true");
        expect(childButton).toHaveAttribute("aria-expanded", "false");
        expect(transformOf(parentButton)).not.toBe("none");
        expect(transformOf(childButton)).toBe("none");
      },
    );

    await step("Opening the child rotates only its chevron", async () => {
      await userEvent.click(childButton);

      expect(childButton).toHaveAttribute("aria-expanded", "true");
      await waitFor(() => expect(transformOf(childButton)).not.toBe("none"));
      expect(transformOf(parentButton)).not.toBe("none");
    });

    await step("Closing the child flattens its chevron again", async () => {
      await userEvent.click(childButton);

      expect(childButton).toHaveAttribute("aria-expanded", "false");
      await waitFor(() => expect(transformOf(childButton)).toBe("none"));
    });
  },
};

export const NestedContent: Story = {
  render: () => (
    <ReadMore header="Parent">
      <p>Parent content</p>
      <ReadMore header="Child" defaultOpen>
        <p>Child content</p>
      </ReadMore>
    </ReadMore>
  ),
  play: async ({ canvasElement, step }) => {
    // Queried from the roots instead of by role: the parent is closed,
    // so its content is display:none and testing-library's role queries
    // (which skip hidden elements) cannot find the child button.
    const roots = canvasElement.querySelectorAll(".aksel-read-more");
    const parentRoot = roots[0];
    const childRoot = roots[1];
    const parentButton = buttonOf(parentRoot);

    await step(
      "Closed parent hides its content, open child content shows",
      async () => {
        expect(getComputedStyle(contentOf(parentRoot)).display).toBe("none");
        expect(getComputedStyle(contentOf(childRoot)).display).not.toBe("none");
      },
    );

    await step("Opening the parent shows both contents", async () => {
      await userEvent.click(parentButton);

      expect(parentRoot).toHaveAttribute("data-state", "open");
      expect(childRoot).toHaveAttribute("data-state", "open");
      expect(getComputedStyle(contentOf(parentRoot)).display).not.toBe("none");
      expect(getComputedStyle(contentOf(childRoot)).display).not.toBe("none");
    });
  },
};

export const NestedVariant: Story = {
  render: () => (
    <VStack gap="space-16">
      <ReadMore header="Moderate parent" variant="moderate" defaultOpen>
        <p>Parent content</p>
        <ReadMore header="Ghost child" variant="ghost">
          <p>Child content</p>
        </ReadMore>
      </ReadMore>
      <ReadMore header="Ghost parent" variant="ghost" defaultOpen>
        <p>Parent content</p>
        <ReadMore header="Moderate child" variant="moderate">
          <p>Child content</p>
        </ReadMore>
      </ReadMore>
    </VStack>
  ),
  play: async ({ canvasElement, step }) => {
    const roots = canvasElement.querySelectorAll(".aksel-read-more");
    const [moderateParent, ghostChild, ghostParent, moderateChild] = [
      roots[0],
      roots[1],
      roots[2],
      roots[3],
    ];

    await step(
      "Ghost child does not inherit the moderate parent's button background",
      async () => {
        expect(backgroundOf(buttonOf(moderateParent))).not.toBe(TRANSPARENT);
        expect(backgroundOf(buttonOf(ghostChild))).toBe(TRANSPARENT);
      },
    );

    await step(
      "Moderate child keeps its own background inside a ghost parent",
      async () => {
        expect(backgroundOf(buttonOf(ghostParent))).toBe(TRANSPARENT);
        expect(backgroundOf(buttonOf(moderateChild))).not.toBe(TRANSPARENT);
      },
    );
  },
};
