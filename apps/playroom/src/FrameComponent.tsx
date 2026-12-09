import type { FrameSettingsValues } from "playroom";
import * as React from "react";
import "@navikt/ds-css";
import { Theme } from "@navikt/ds-react/Theme";

const FrameComponent = ({
  children,
  theme,
}: {
  children: React.ReactNode;
  theme: "light" | "dark";
}) => {
  if (window.origin !== "null") {
    return <p>Cannot render this example outside an isolated sandbox.</p>;
  }

  /**
   * Stops code from running if not in an isolated sandbox
   * [url]/frame.html?code=...
   * would run code outside of iframe sandbox if accessed directly.
   * */
  if (window.parent === window) {
    return <p>Open the example in the Aksel Sandbox editor or preview.</p>;
  }

  return (
    <Theme theme={theme} asChild>
      <div id="sandbox-wrapper" style={{ minHeight: "100vh" }}>
        {children}
      </div>
    </Theme>
  );
};

FrameComponent.frameSrc = ({
  code,
  themeName,
  frameSettings,
}: {
  code: string;
  themeName?: string;
  frameSettings?: FrameSettingsValues;
}) => {
  const params = new URLSearchParams({ code });
  if (themeName) params.set("themeName", themeName);
  if (frameSettings) params.set("frameSettings", JSON.stringify(frameSettings));
  return `./frame-host.html#?${params}`;
};

export default FrameComponent;
