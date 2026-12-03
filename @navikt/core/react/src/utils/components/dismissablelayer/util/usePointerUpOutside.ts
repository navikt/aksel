import { useEffect, useRef } from "react";
import { useEventCallback } from "../../../hooks";
import {
  CUSTOM_EVENTS,
  type CustomPointerEvent,
  dispatchCustomEvent,
} from "./dispatchCustomEvent";
import { getShadowRoots } from "./getShadowRoots";

/**
 * Listens for `pointerup` outside a react subtree.
 * Returns props to pass to the node we want to check for outside events.
 * By checking `isPointerInsideReactTreeRef` we can determine if the event happened outside the subtree of the node, saving some element-comparisons.
 */
export function usePointerUpOutside(
  callback?: (event: CustomPointerEvent) => void,
  ownerDocument: Document = globalThis?.document,
  enabled: boolean = true,
  node?: Element | null,
  anchor?: Element | null,
) {
  // Keep callback ref stable
  const handlePointerUpOutside = useEventCallback(callback) as EventListener;
  // Tracks if the pointer interaction started inside the React subtree.
  const isPointerInsideReactTreeRef = useRef(false);

  useEffect(() => {
    if (!enabled || !node) {
      return;
    }

    const shadowRoots = getShadowRoots([node, anchor]);
    let capturedEvent: PointerEvent | null = null;
    let capturedTarget: EventTarget | null = null;

    // Capture phase runs outer -> inner across nested shadow roots,
    // so the deepest accessible un-retargeted target wins.
    const handleShadowPointerUp = (event: Event) => {
      capturedEvent = event as PointerEvent;
      capturedTarget = event.target;
    };

    const handlePointerUp = (event: PointerEvent) => {
      const target =
        capturedEvent === event && capturedTarget
          ? capturedTarget
          : event.target;
      capturedEvent = null;
      capturedTarget = null;

      /**
       * The `DismisableLayer`-API is based on the ability to stop events from propagating and in the end calling `onDismiss`
       * if `usePointerUpOutside`-callback does not run `event.preventDefault()`.
       *
       * Although `pointerup` is already a cancelable event, we still dispatch a custom event
       * to keep parity with focus outside handling and ensure ordering.
       */
      if (target && !isPointerInsideReactTreeRef.current) {
        dispatchCustomEvent(
          CUSTOM_EVENTS.POINTER_UP_OUTSIDE,
          handlePointerUpOutside,
          { originalEvent: event },
          target,
        );
      }
      /* Reset for next interaction. */
      isPointerInsideReactTreeRef.current = false;
    };

    /* Mostly relevant if user moved touch after touch-start */
    const handlePointerCancel = () => {
      capturedEvent = null;
      capturedTarget = null;
      /* Reset state if interaction is cancelled */
      isPointerInsideReactTreeRef.current = false;
    };

    /**
     * If this hook executes in a component that mounts via a `pointerup` event, the event
     * would bubble up to the document and trigger a `pointerUpOutside` event. We avoid
     * this by delaying the event listener registration on the document.
     * This is not React specific, but rather how the DOM works, ie:
     * ```
     * button.addEventListener('pointerup', () => {
     *   console.log('I will log');
     *   document.addEventListener('pointerup', () => {
     *     console.log('I will also log');
     *   })
     * });
     */
    const timerId = window.setTimeout(() => {
      for (const root of shadowRoots) {
        root.addEventListener("pointerup", handleShadowPointerUp, {
          capture: true,
        });
      }
      ownerDocument.addEventListener("pointerup", handlePointerUp);
      ownerDocument.addEventListener("pointercancel", handlePointerCancel);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      for (const root of shadowRoots) {
        root.removeEventListener("pointerup", handleShadowPointerUp, {
          capture: true,
        });
      }
      ownerDocument.removeEventListener("pointerup", handlePointerUp);
      ownerDocument.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [ownerDocument, handlePointerUpOutside, enabled, node, anchor]);

  /**
   * Ensures we check React component tree (not just DOM tree).
   * This makes sure that if you start or end a pointer interaction inside the
   * React tree (e.g. Modal), we don't trigger the outside event on pointer up.
   */
  return {
    onPointerDownCapture: () => {
      isPointerInsideReactTreeRef.current = true;
    },
    onPointerUpCapture: () => {
      isPointerInsideReactTreeRef.current = true;
    },
  };
}
