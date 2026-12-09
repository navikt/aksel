import type React from "react";
import { useState } from "react";
import { useClientLayoutEffect } from "../../utils-external";

interface UseAnchorElementOptions {
  /**
   * When false, clears stored state and returns `{ element: null, isResolved: false }`.
   * @default true
   */
  enabled?: boolean;
  /**
   * Key identifying the current anchor context.
   * Changing the key invalidates `isResolved` synchronously during render until the next commit.
   */
  key?: string;
}

interface AnchorElementState<T extends Element> {
  key: string | undefined;
  element: T | null;
}

/**
 * Observes an anchor ref on commit and exposes its currently connected DOM element.
 */
function useAnchorElement<T extends Element>(
  anchorRef: React.RefObject<T | null> | undefined,
  options?: UseAnchorElementOptions,
): { element: T | null; isResolved: boolean } {
  const enabled = options?.enabled ?? true;
  const key = options?.key;

  const [state, setState] = useState<AnchorElementState<T> | null>(null);

  // Re-read anchorRef on each commit (ref mutations alone do not trigger renders).
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- Intentionally runs on every commit to observe late-mounting or unmounted anchors.
  useClientLayoutEffect(() => {
    if (!enabled) {
      if (state !== null) {
        setState((prev) => (prev === null ? prev : null));
      }
      return;
    }

    const candidate = anchorRef?.current ?? null;
    const nextElement = candidate?.isConnected ? candidate : null;

    // Compare before calling setState: right after a commit React may still schedule an extra render for `prev => prev`.
    if (state && state.key === key && state.element === nextElement) {
      return;
    }

    setState((prev) =>
      prev && prev.key === key && prev.element === nextElement
        ? prev
        : { key, element: nextElement },
    );
  });

  // Comparing keys marks a new step unresolved during render (before commit), preventing a 1-frame fallback dialog flash.
  const isResolved = enabled && state !== null && state.key === key;

  return {
    element: isResolved ? state.element : null,
    isResolved,
  };
}

export { useAnchorElement };
