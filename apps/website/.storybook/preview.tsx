import a11yAddon from "@storybook/addon-a11y";
import docsAddon from "@storybook/addon-docs";
import themesAddon, { withThemeByClassName } from "@storybook/addon-themes";
import { definePreview } from "@storybook/nextjs-vite";
import type { JSX } from "react";
import { Box, Theme } from "@navikt/ds-react";
import "./aksel-storybook.css";

const withTheme = (Story: () => JSX.Element) => {
  return (
    <Theme hasBackground asChild>
      <Box padding="space-32" minHeight="100vh">
        <Story />
      </Box>
    </Theme>
  );
};

const preview = definePreview({
  addons: [a11yAddon(), themesAddon(), docsAddon()],
  parameters: {
    backgrounds: { disable: true },
    docs: { codePanel: false },
    layout: "fullscreen",
  },
  decorators: [
    withTheme,
    withThemeByClassName({
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
    }),
  ],
});

export default preview;
