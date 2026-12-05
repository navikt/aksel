import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import { Checkbox, CheckboxGroup } from ".";
import { Fieldset } from "../fieldset/Fieldset";

const firstArgumentOfFirstCall = (fn: ReturnType<typeof vi.fn>) =>
  fn.mock.calls[0][0];

test("checkbox group chains onChange calls", async () => {
  const onGroupChange = vi.fn();
  const onChange = vi.fn();
  const value = "Checkbox value";
  const label = "My pretty label";

  render(
    <CheckboxGroup legend="legend" onChange={onGroupChange}>
      <Checkbox onChange={onChange} value={value}>
        {label}
      </Checkbox>
    </CheckboxGroup>,
  );

  fireEvent.click(screen.getByLabelText(label));

  expect(onGroupChange).toHaveBeenCalledTimes(1);
  expect(onGroupChange).toHaveBeenCalledWith([value]);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(firstArgumentOfFirstCall(onChange).target.checked).toBe(true);
});

describe("Checkbox handles controlled-state correctly", () => {
  const CheckboxComponent = ({ onChange = () => null, value }) => (
    <CheckboxGroup legend="legend" onChange={onChange} value={value}>
      <Checkbox value="value1">label1</Checkbox>
      <Checkbox value="value2">label2</Checkbox>
    </CheckboxGroup>
  );

  test("Checkbox is still checked after click when controlled", async () => {
    render(<CheckboxComponent value={["value1", "value2"]} />);

    fireEvent.click(screen.getByLabelText("label1"));
    fireEvent.click(screen.getByLabelText("label2"));

    expect((screen.getByLabelText("label1") as HTMLInputElement).checked).toBe(
      true,
    );

    expect((screen.getByLabelText("label2") as HTMLInputElement).checked).toBe(
      true,
    );
  });

  test("onChange called with expected values", async () => {
    const onGroupChange = vi.fn();

    render(
      <CheckboxComponent
        onChange={onGroupChange}
        value={["value1", "value2"]}
      />,
    );

    fireEvent.click(screen.getByLabelText("label1"));
    expect(onGroupChange).toHaveBeenLastCalledWith(["value2"]);

    fireEvent.click(screen.getByLabelText("label2"));
    expect(onGroupChange).toHaveBeenLastCalledWith(["value1"]);
  });

  test("Checkboxes updates after value-prop change", () => {
    const { rerender } = render(<CheckboxComponent value={[]} />);

    expect((screen.getByLabelText("label1") as HTMLInputElement).checked).toBe(
      false,
    );
    expect((screen.getByLabelText("label2") as HTMLInputElement).checked).toBe(
      false,
    );

    rerender(<CheckboxComponent value={["value1", "value2"]} />);

    expect((screen.getByLabelText("label1") as HTMLInputElement).checked).toBe(
      true,
    );
    expect((screen.getByLabelText("label2") as HTMLInputElement).checked).toBe(
      true,
    );
  });
});

describe("Checkbox outside CheckboxCard", () => {
  test("does not toggle when clicking description", () => {
    render(
      <CheckboxGroup legend="legend">
        <Checkbox value="value1" description="Checkbox description">
          label1
        </Checkbox>
      </CheckboxGroup>,
    );

    fireEvent.click(screen.getByText("Checkbox description"));

    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "label1" })
        .checked,
    ).toBe(false);
  });
});

describe("CheckboxGroup error announcement", () => {
  test("announces group error once on the fieldset, not per option", () => {
    render(
      <CheckboxGroup legend="Checkbox group" error="Group error">
        <Checkbox value="1">Checkbox 1</Checkbox>
        <Checkbox value="2" description="Option description">
          Checkbox 2
        </Checkbox>
      </CheckboxGroup>,
    );
    const group = screen.getByRole("group");
    const labelledByIds = (group.getAttribute("aria-labelledby") ?? "").split(" ");
    const errorId = labelledByIds.find(
      (id) => document.getElementById(id)?.textContent === "Group error",
    );
    expect(errorId).toBeDefined();
    expect(group).toHaveAttribute("aria-invalid", "true");
    for (const checkbox of screen.getAllByRole("checkbox")) {
      expect(checkbox.getAttribute("aria-describedby") ?? "").not.toContain(errorId);
    }
  });

  test("announces legend, description and error on the fieldset, and each option's own description", () => {
    render(
      <CheckboxGroup
        legend="Checkbox group"
        description="Group description"
        error="Group error"
      >
        <Checkbox value="1" description="Option description">
          Checkbox 1
        </Checkbox>
      </CheckboxGroup>,
    );
    const group = screen.getByRole("group");
    const labelledByIds = (group.getAttribute("aria-labelledby") ?? "").split(" ");
    const labelledByText = labelledByIds
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(labelledByText).toContain("Checkbox group");
    expect(labelledByText).toContain("Group description");
    expect(labelledByText).toContain("Group error");
    const checkbox = screen.getByRole("checkbox");
    const describedByIds = (checkbox.getAttribute("aria-describedby") ?? "").split(" ");
    const describedByText = describedByIds
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(describedByText).toContain("Option description");
    expect(describedByText).not.toContain("Group error");
  });

  test("plain Fieldset still announces the error on each input", () => {
    render(
      <Fieldset legend="Plain fieldset" error="Plain error">
        <Checkbox value="1">Checkbox 1</Checkbox>
      </Fieldset>,
    );
    const checkbox = screen.getByRole("checkbox");
    const describedByIds = (checkbox.getAttribute("aria-describedby") ?? "").split(" ");
    const describedByText = describedByIds
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(describedByText).toContain("Plain error");
    const group = screen.getByRole("group");
    const labelledByIds = (group.getAttribute("aria-labelledby") ?? "").split(" ");
    const labelledByText = labelledByIds
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(labelledByText).not.toContain("Plain error");
  });
});

describe("CheckboxGroup error announcement — Copilot review fixes (#5651)", () => {
  test("supplied aria-labelledby still gets the group error appended", () => {
    render(
      <>
        <div id="external-label">External group label</div>
        <CheckboxGroup
          legend="Checkbox group"
          aria-labelledby="external-label"
          error="Group error"
        >
          <Checkbox value="1">Checkbox 1</Checkbox>
        </CheckboxGroup>
      </>,
    );
    const group = screen.getByRole("group");
    const labelledByIds = (group.getAttribute("aria-labelledby") ?? "")
      .split(" ")
      .filter(Boolean);
    expect(labelledByIds).toContain("external-label");
    const errorId = labelledByIds.find(
      (id) => document.getElementById(id)?.textContent === "Group error",
    );
    expect(errorId).toBeDefined();
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox.getAttribute("aria-describedby") ?? "").not.toContain(
      errorId,
    );
  });

  test("group nested in an errored Fieldset keeps the inherited error on its options", () => {
    render(
      <Fieldset legend="Outer fieldset" error="Outer error">
        <CheckboxGroup legend="Inner group">
          <Checkbox value="1">Checkbox 1</Checkbox>
        </CheckboxGroup>
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "Inner group" });
    const labelledByText = (group.getAttribute("aria-labelledby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(labelledByText).not.toContain("Outer error");
    const checkbox = screen.getByRole("checkbox");
    const describedByText = (checkbox.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(describedByText).toContain("Outer error");
  });

  test("nested group announces its own error on the group and keeps the inherited error on its options", () => {
    render(
      <Fieldset legend="Outer fieldset" error="Outer error">
        <CheckboxGroup legend="Inner group" error="Inner error">
          <Checkbox value="1">Checkbox 1</Checkbox>
        </CheckboxGroup>
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: /Inner group/ });
    const labelledByText = (group.getAttribute("aria-labelledby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(labelledByText).toContain("Inner error");
    expect(labelledByText).not.toContain("Outer error");
    const checkbox = screen.getByRole("checkbox");
    const describedByText = (checkbox.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(describedByText).toContain("Outer error");
    expect(describedByText).not.toContain("Inner error");
  });
});
