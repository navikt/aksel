import { beforeAll } from "vitest";

/*
 * WebKit can hold back the first animation frame in a fresh test iframe for over a second on CI.
 * Mount focus (e.g. FocusBoundary) waits for a frame, so the first `waitFor(toHaveFocus)` would hit
 * its 1s timeout. Waiting for one frame here moves that delay into the hook instead.
 */
beforeAll(async () => {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
});
