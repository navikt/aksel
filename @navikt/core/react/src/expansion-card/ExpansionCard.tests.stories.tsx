import type { StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, userEvent, within } from "storybook/test";
import { ExpansionCard } from ".";
import { Link } from "../link";

export default {
  title: "ds-react/ExpansionCard/Tests",
  component: ExpansionCard,
  parameters: { chromatic: { disable: true } },
};

type Story = StoryObj<typeof ExpansionCard>;

const outlineStyle = (element: Element) =>
  getComputedStyle(element).outlineStyle;

export const KeyboardFocusRingOnCard: Story = {
  render: () => (
    <ExpansionCard aria-label="Utbetaling">
      <ExpansionCard.Header>
        <ExpansionCard.Title>Utbetaling</ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>
        <Link href="#">Les mer om utbetaling</Link>
      </ExpansionCard.Content>
    </ExpansionCard>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("region", { name: "Utbetaling" });
    const trigger = canvas.getByRole("button", { expanded: false });

    await step("Closed: ring moves from trigger to card", async () => {
      expect(outlineStyle(card)).toBe("none");

      await userEvent.tab();

      expect(trigger).toHaveFocus();
      expect(trigger.matches(":focus-visible")).toBe(true);
      expect(outlineStyle(card)).toBe("solid");
      expect(outlineStyle(trigger)).toBe("none");
    });

    await step("Open: card keeps the ring", async () => {
      await userEvent.keyboard("{Enter}");

      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(trigger).toHaveFocus();
      expect(outlineStyle(card)).toBe("solid");
      expect(outlineStyle(trigger)).toBe("none");
    });

    await step("Focus inside content does not ring the card", async () => {
      const link = await canvas.findByRole("link", {
        name: "Les mer om utbetaling",
      });

      await userEvent.tab();

      expect(link).toHaveFocus();
      expect(outlineStyle(card)).toBe("none");
    });
  },
};
