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
  // Fail closed if this static file is served without its sandbox policy.
  if (window.origin !== "null") {
    return <p>Cannot render this example outside an isolated sandbox.</p>;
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
