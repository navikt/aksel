import path from "node:path";
import type { PlayroomConfig } from "playroom";

// `public/` (frame-host and robots.txt) is only copied into `dist` on build.
// Use `yarn build && yarn serve` to test the sandboxed renderer locally.

module.exports = {
  baseUrl: "./",
  components: path.resolve("./src/components.ts"),
  outputPath: path.resolve("./dist"),
  title: "Aksel Sandbox",
  snippets: path.resolve("./src/snippets.ts"),
  widths: [320, 480, 768, 1024, 1280, 1440],
  defaultVisibleWidths: [1280],
  defaultVisibleThemes: ["light", "dark"],
  themes: "./src/themes.ts",
  port: 9000,
  frameComponent: path.resolve("./src/FrameComponent.tsx"),
  openBrowser: false,
  paramType: "search", // default is 'hash'
  exampleCode: `
<GlobalAlert status="success">
  <GlobalAlert.Header>
    <GlobalAlert.Title>Welcome to Aksel sandbox!</GlobalAlert.Title>
  </GlobalAlert.Header>
</GlobalAlert>
  `,
  webpackConfig: () => ({
    module: {
      rules: [
        {
          test: /\.(js|ts|tsx)$/,
          include: [path.resolve("./")],
          use: [
            {
              loader: require.resolve("babel-loader"),
              options: {
                presets: [
                  [
                    require.resolve("@babel/preset-env"),
                    { shippedProposals: true },
                  ],
                  require.resolve("@babel/preset-react"),
                  require.resolve("@babel/preset-typescript"),
                ],
              },
            },
          ],
        },
        {
          test: /\.css$/i,
          include: [require.resolve("@navikt/ds-css")],
          use: ["style-loader", "css-loader"],
        },
      ],
    },
  }),
} satisfies PlayroomConfig;
