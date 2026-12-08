import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { userEvent, within } from "storybook/test";
import { LinkIcon, ThumbUpIcon } from "@navikt/aksel-icons";
import { CopyButton } from ".";
import { Tooltip } from "../tooltip";
import { renderStoriesForChromatic } from "../utils/renderStoriesForChromatic";

const meta: Meta<typeof CopyButton> = {
  title: "ds-react/CopyButton",
  component: CopyButton,
  parameters: {
    chromatic: { disable: true },
  },
};
export default meta;

type Story = StoryObj<typeof CopyButton>;

export const Default: Story = {
  render: (props) => <CopyButton {...props} />,
  argTypes: {
    size: {
      control: { type: "radio" },
      options: ["medium", "small", "xsmall"],
    },
    iconPosition: {
      control: { type: "radio" },
      options: ["left", "right"],
    },
  },
  args: {
    size: "medium",
    activeDuration: 2000,
    copyText: "3.14",
    text: "",
    activeText: "",
    title: "",
  },
};

export const Interaction: Story = {
  render: () => (
    <CopyButton
      copyText="3.14"
      data-color="accent"
      text="Kopier"
      data-testid="copy-button"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByTestId("copy-button");

    userEvent.click(button);
  },
};

export const IconPosition: Story = {
  render: () => (
    <div className="colgap">
      <CopyButton copyText="3.14" iconPosition="left" text="Kopier" />

      <CopyButton copyText="3.14" iconPosition="right" text="Kopier" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="colgap">
      <div className="rowgap">
        <CopyButton copyText="3.14" />
        <CopyButton copyText="3.14" text="Kopier" />
      </div>
      <div className="rowgap">
        <CopyButton size="small" copyText="3.14" />
        <CopyButton size="small" copyText="3.14" text="Kopier" />
      </div>
      <div className="rowgap">
        <CopyButton size="xsmall" copyText="3.14" />
        <CopyButton size="xsmall" copyText="3.14" text="Kopier" />
      </div>
    </div>
  ),
};

export const Texts: Story = {
  render: () => (
    <div className="colgap">
      <div>
        <CopyButton
          copyText="3.14"
          text="Kopier XYZ"
          activeText="Kopierte XYZ"
        />
      </div>
      <div>
        <CopyButton
          copyText="3.14"
          size="small"
          text="Kopier XYZ"
          activeText="Kopierte XYZ"
        />
      </div>
      <div>
        <CopyButton
          copyText="3.14"
          size="xsmall"
          text="Kopier XYZ"
          activeText="Kopierte XYZ"
        />
      </div>
    </div>
  ),
};

export const Icons: Story = {
  render: () => (
    <div className="rowgap">
      <div>
        <CopyButton
          copyText="3.14"
          icon={<LinkIcon title="Kopier" />}
          activeIcon={<ThumbUpIcon title="Kopiert" />}
        />
      </div>
      <div>
        <CopyButton
          copyText="3.14"
          size="small"
          icon={<LinkIcon title="Kopier" />}
          activeIcon={<ThumbUpIcon title="Kopiert" />}
        />
      </div>
      <div>
        <CopyButton
          copyText="3.14"
          size="xsmall"
          icon={<LinkIcon title="Kopier" />}
          activeIcon={<ThumbUpIcon title="Kopiert" />}
        />
      </div>
    </div>
  ),
};

export const InlineDemo: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      <CopyButton size="small" copyText="3.14" /> Kopier dette feltet
    </div>
  ),
};

export const WithTooltip: Story = {
  render: () => {
    return (
      <div>
        <Tooltip content="Kopier fødselsnummer">
          <CopyButton copyText="3.14" />
        </Tooltip>
      </div>
    );
  },
};

export const Duration: Story = {
  render: () => <CopyButton copyText="3.14" activeDuration={300} />,
};

/**
 * Copies a link as rich text, with the URL as plain-text fallback for targets without rich-text support.
 */
export const RichText: Story = {
  render: () => (
    <CopyButton
      copyText="Aksel: https://aksel.nav.no"
      clipboardItem={() =>
        new ClipboardItem({
          "text/plain": "Aksel: https://aksel.nav.no",
          "text/html": '<a href="https://aksel.nav.no">Aksel</a>',
        })
      }
      text="Kopier lenke"
    />
  ),
};

const imageSrc = "https://placehold.co/600x400/png";

/**
 * Copies an image, with text as fallback for targets without image support.
 * The image is fetched on click as a promise value, so the copy still happens within the click.
 */
export const CopyImage: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <img src={imageSrc} alt="Plassholderbilde" width={300} />
      <CopyButton
        copyText="Plassholderbilde"
        clipboardItem={() =>
          new ClipboardItem({
            "text/plain": "Plassholderbilde",
            "image/png": fetch(imageSrc).then((res) => res.blob()),
          })
        }
        text="Kopier bilde"
      />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="colgap">
      <CopyButton copyText="3.14" disabled />
      <CopyButton copyText="3.14" size="small" disabled />
    </div>
  ),
};

export const Chromatic = renderStoriesForChromatic({
  IconPosition,
  Sizes,
  Texts,
  Icons,
  InlineDemo,
  WithTooltip,
  Duration,
  Disabled,
});
