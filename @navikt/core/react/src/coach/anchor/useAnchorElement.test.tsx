import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, test } from "vitest";
import { useAnchorElement } from "./useAnchorElement";

describe("useAnchorElement", () => {
  test("resolves a connected element and bails out without extra renders when unchanged", () => {
    const anchorRef = React.createRef<HTMLButtonElement>();
    const snapshots: Array<{
      element: HTMLButtonElement | null;
      isResolved: boolean;
    }> = [];

    function Harness({ tick }: { tick: number }) {
      const result = useAnchorElement(anchorRef);
      snapshots.push(result);
      return (
        <button ref={anchorRef} type="button">
          Target {tick}
        </button>
      );
    }

    const { rerender } = render(<Harness tick={0} />);

    // Initial render (unresolved) + one commit resolving the element, then bail-out.
    expect(snapshots).toHaveLength(2);
    expect(snapshots[0]).toEqual({ element: null, isResolved: false });
    expect(snapshots[1]).toEqual({
      element: anchorRef.current,
      isResolved: true,
    });

    // Re-rendering with the same connected anchor causes only that single render.
    rerender(<Harness tick={1} />);
    expect(snapshots).toHaveLength(3);
    expect(snapshots[2]).toEqual({
      element: anchorRef.current,
      isResolved: true,
    });
  });

  test("invalidates isResolved synchronously when key changes and clears state when disabled", () => {
    const firstRef = React.createRef<HTMLButtonElement>();
    const secondRef = React.createRef<HTMLButtonElement>();
    const snapshots: Array<{
      element: HTMLButtonElement | null;
      isResolved: boolean;
    }> = [];

    function Harness({
      enabled,
      anchorKey,
      activeRef,
    }: {
      enabled: boolean;
      anchorKey: string;
      activeRef: React.RefObject<HTMLButtonElement | null>;
    }) {
      const result = useAnchorElement(activeRef, { enabled, key: anchorKey });
      snapshots.push(result);
      return (
        <>
          <button ref={firstRef} type="button">
            First
          </button>
          <button ref={secondRef} type="button">
            Second
          </button>
        </>
      );
    }

    const { rerender } = render(
      <Harness enabled anchorKey="0:first" activeRef={firstRef} />,
    );
    expect(snapshots[snapshots.length - 1]).toEqual({
      element: firstRef.current,
      isResolved: true,
    });

    // Changing key invalidates resolution during the first render before committing the new anchor.
    snapshots.length = 0;
    rerender(<Harness enabled anchorKey="1:second" activeRef={secondRef} />);
    expect(snapshots).toEqual([
      { element: null, isResolved: false },
      { element: secondRef.current, isResolved: true },
    ]);

    // Disabling returns unresolved null and clears stored state so re-enabling with the same key re-resolves cleanly.
    snapshots.length = 0;
    rerender(
      <Harness enabled={false} anchorKey="1:second" activeRef={secondRef} />,
    );
    expect(snapshots[snapshots.length - 1]).toEqual({
      element: null,
      isResolved: false,
    });

    snapshots.length = 0;
    rerender(<Harness enabled anchorKey="1:second" activeRef={secondRef} />);
    expect(snapshots).toEqual([
      { element: null, isResolved: false },
      { element: secondRef.current, isResolved: true },
    ]);
  });

  test("observes late-mounting and unmounting anchor elements", () => {
    const anchorRef = React.createRef<HTMLButtonElement>();
    const snapshots: Array<{
      element: HTMLButtonElement | null;
      isResolved: boolean;
    }> = [];

    function Harness({ mounted }: { mounted: boolean }) {
      snapshots.push(useAnchorElement(anchorRef));
      return mounted ? (
        <button ref={anchorRef} type="button">
          Dynamic
        </button>
      ) : null;
    }

    const { rerender } = render(<Harness mounted={false} />);
    expect(snapshots[snapshots.length - 1]).toEqual({
      element: null,
      isResolved: true,
    });

    rerender(<Harness mounted={true} />);
    expect(snapshots[snapshots.length - 1]).toEqual({
      element: anchorRef.current,
      isResolved: true,
    });

    rerender(<Harness mounted={false} />);
    expect(snapshots[snapshots.length - 1]).toEqual({
      element: null,
      isResolved: true,
    });
  });
});
