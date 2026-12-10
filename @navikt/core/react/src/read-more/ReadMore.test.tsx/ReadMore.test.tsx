import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test } from "vitest";
import { ReadMore } from ".";

// Nested ReadMore state is per-instance: these tests assert data-state and
// aria-expanded only. Chevron rotation, content visibility, and the variant
// background are covered by the play tests in ReadMore.tests.stories.tsx.
const renderNested = ({
  parentOpen = true,
  childOpen = false,
}: {
  parentOpen?: boolean;
  childOpen?: boolean;
} = {}) => {
  render(
    <ReadMore header="Parent" defaultOpen={parentOpen}>
      <p>Parent content</p>
      <ReadMore header="Child" defaultOpen={childOpen}>
        <p>Child content</p>
      </ReadMore>
    </ReadMore>,
  );
  const roots = document.querySelectorAll(".aksel-read-more");
  return {
    parentRoot: roots[0],
    childRoot: roots[1],
    parentButton: screen.getByRole("button", { name: "Parent" }),
    childButton: screen.getByRole("button", { name: "Child" }),
  };
};

describe("nested ReadMore", () => {
  test("parent and child keep independent open state", () => {
    const { parentRoot, childRoot, parentButton, childButton } = renderNested();

    expect(parentRoot).toHaveAttribute("data-state", "open");
    expect(childRoot).toHaveAttribute("data-state", "closed");
    expect(parentButton).toHaveAttribute("aria-expanded", "true");
    expect(childButton).toHaveAttribute("aria-expanded", "false");
  });

  test("opening the child does not change the parent state", () => {
    const { parentRoot, childRoot, childButton } = renderNested();

    fireEvent.click(childButton);

    expect(parentRoot).toHaveAttribute("data-state", "open");
    expect(childRoot).toHaveAttribute("data-state", "open");
    expect(childButton).toHaveAttribute("aria-expanded", "true");
  });

  test("closing the child after opening it restores its closed state", () => {
    const { childRoot, childButton } = renderNested();

    fireEvent.click(childButton);
    expect(childRoot).toHaveAttribute("data-state", "open");

    fireEvent.click(childButton);
    expect(childRoot).toHaveAttribute("data-state", "closed");
    expect(childButton).toHaveAttribute("aria-expanded", "false");
  });

  test("toggling the parent closed while the child is open keeps the child's own state", () => {
    const { parentButton, parentRoot, childRoot, childButton } = renderNested({
      childOpen: true,
    });

    fireEvent.click(parentButton);

    expect(parentRoot).toHaveAttribute("data-state", "closed");
    expect(childRoot).toHaveAttribute("data-state", "open");
    expect(childButton).toHaveAttribute("aria-expanded", "true");
  });

  test("opening the parent does not open the child", () => {
    const { parentButton, parentRoot, childRoot, childButton } = renderNested({
      parentOpen: false,
    });

    fireEvent.click(parentButton);

    expect(parentRoot).toHaveAttribute("data-state", "open");
    expect(childRoot).toHaveAttribute("data-state", "closed");
    expect(childButton).toHaveAttribute("aria-expanded", "false");
  });
});
