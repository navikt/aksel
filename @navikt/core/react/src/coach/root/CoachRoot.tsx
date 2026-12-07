import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { XMarkIcon } from "@navikt/aksel-icons";
import { Button } from "../../button";
import { Dialog } from "../../dialog";
import { useModalContext } from "../../modal/root/ModalRoot.context";
import { Portal } from "../../portal";
import Spacer from "../../primitives/stack/Spacer";
import { useClientLayoutEffect } from "../../utils-external";
import { DismissableLayer } from "../../utils/components/dismissablelayer/DismissableLayer";
import { FocusBoundary } from "../../utils/components/focus-boundary/FocusBoundary";
import { FocusGuards } from "../../utils/components/focus-guards/FocusGuards";
import { consoleWarning } from "../../utils/helpers/consoleWarning";
import { useControllableState, useMergeRefs } from "../../utils/hooks";
import { useI18n } from "../../utils/i18n/i18n.hooks";
import type {
  CoachAnchorStep,
  CoachDialogStep,
  CoachProps,
  CoachSingleStepProps,
  CoachStepBase,
  CoachStepItem,
  CoachStepTarget,
  CoachTourProps,
} from "../Coach.types";
import { CoachAnchor } from "../anchor/CoachAnchor";
import { CoachBeacon, type CoachBeaconProps } from "../beacon/CoachBeacon";
import {
  CoachDescription,
  type CoachDescriptionProps,
} from "../description/CoachDescription";
import { CoachFooter, type CoachFooterProps } from "../footer/CoachFooter";
import { canReceiveFocus } from "../helpers/focus";
import { resolveAnchorPlacements } from "../helpers/positioning";
import { missingTriggersWarning } from "../helpers/warnings";
import { CoachImage, type CoachImageProps } from "../image/CoachImage";
import {
  CoachProgress,
  type CoachProgressProps,
} from "../progress/CoachProgress";
import { CoachStep, type CoachStepProps } from "../step/CoachStep";
import { CoachTitle, type CoachTitleProps } from "../title/CoachTitle";
import {
  CoachCloseTrigger,
  type CoachCloseTriggerProps,
} from "../trigger/CoachCloseTrigger";
import {
  CoachNextTrigger,
  type CoachNextTriggerProps,
} from "../trigger/CoachNextTrigger";
import {
  CoachPreviousTrigger,
  type CoachPreviousTriggerProps,
} from "../trigger/CoachPreviousTrigger";
import {
  CoachContextProvider,
  type CoachTourTrigger,
} from "./CoachRoot.context";

// Coach restores focus itself when the tour closes, so step changes don't move focus.
const disableReturnFocus = () => undefined;

const CoachRoot = (props: CoachProps) => {
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onFinish,
    step: stepProp,
    defaultStep = 0,
    onStepChange,
    resetOnClose = true,
    translations,
    children,
    renderStep,
  } = props;

  const translate = useI18n("Coach", translations);
  const modalContext = useModalContext(false);

  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [uncontrolledStep, setUncontrolledStep] = useState(defaultStep);
  const [anchorState, setAnchorState] = useState<{
    stepIndex: number;
    stepId: string;
    element: Element | null;
  } | null>(null);
  const [titleId, setTitleId] = useState<string>();
  const [stepElement, setStepElement] = useState<HTMLElement | null>(null);
  const stepRef = useRef<HTMLElement | null>(null);
  const mergedStepRef = useMergeRefs(stepRef, setStepElement);

  // Reset only when the tour actually closes, so resetOnClose={false} can resume from the last step.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open && resetOnClose) {
      setUncontrolledStep(defaultStep);
    }
  }

  const {
    steps: tourSteps,
    id: singleId,
    type: singleType,
    title: singleTitle,
    description: singleDescription,
    image: singleImage,
    size: singleSize,
    width: singleWidth,
    "aria-labelledby": singleAriaLabelledBy,
  } = props;
  const singleAnchorRef = props.type === "anchor" ? props.anchorRef : undefined;
  const singlePlacement = props.type === "anchor" ? props.placement : undefined;
  const singleOffset = props.type === "anchor" ? props.offset : undefined;
  const singleBeaconPlacement =
    props.type === "anchor" ? props.beaconPlacement : undefined;
  const singleBeaconOffset =
    props.type === "anchor" ? props.beaconOffset : undefined;

  // Generate the steps for the tour based on props or fallback to single step.
  const steps: readonly CoachStepItem[] = useMemo(
    () =>
      tourSteps ?? [
        {
          id: singleId ?? "step-1",
          type: singleType,
          title: singleTitle,
          description: singleDescription,
          image: singleImage,
          size: singleSize,
          width: singleWidth,
          "aria-labelledby": singleAriaLabelledBy,
          ...(singleType === "anchor"
            ? {
                anchorRef: singleAnchorRef,
                placement: singlePlacement,
                offset: singleOffset,
                beaconPlacement: singleBeaconPlacement,
                beaconOffset: singleBeaconOffset,
              }
            : {}),
        } as CoachStepItem,
      ],
    [
      tourSteps,
      singleId,
      singleType,
      singleTitle,
      singleDescription,
      singleImage,
      singleSize,
      singleWidth,
      singleAriaLabelledBy,
      singleAnchorRef,
      singlePlacement,
      singleOffset,
      singleBeaconPlacement,
      singleBeaconOffset,
    ],
  );

  const activeStepIndex = useMemo(
    () => stepProp ?? uncontrolledStep,
    [stepProp, uncontrolledStep],
  );
  const currentStep = useMemo(
    () => steps[activeStepIndex],
    [steps, activeStepIndex],
  );
  const anchorRef =
    currentStep?.type === "anchor" ? currentStep.anchorRef : undefined;
  const isAnchorStep = open && currentStep?.type === "anchor";
  const isAnchorResolved =
    isAnchorStep &&
    anchorState !== null &&
    anchorState.stepIndex === activeStepIndex &&
    anchorState.stepId === currentStep.id;
  const anchorEl = isAnchorResolved ? anchorState.element : null;

  // Re-read anchorRef on each commit so late-mounting or unmounted anchors are observed.
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- Ref mutations are only visible after commit; state bails out when unchanged.
  useClientLayoutEffect(() => {
    if (!isAnchorStep) {
      setAnchorState((prev) => (prev === null ? prev : null));
      return;
    }

    const candidate = anchorRef?.current ?? null;
    const nextElement = candidate?.isConnected ? candidate : null;
    setAnchorState((prev) =>
      prev &&
      prev.stepIndex === activeStepIndex &&
      prev.stepId === currentStep.id &&
      prev.element === nextElement
        ? prev
        : {
            stepIndex: activeStepIndex,
            stepId: currentStep.id,
            element: nextElement,
          },
    );
  });

  // Smooth scroll to the anchor element if it's outside the viewport
  useEffect(() => {
    if (!open || !anchorEl) {
      return;
    }

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    anchorEl.scrollIntoView?.({
      block: "nearest",
      inline: "center",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [anchorEl, open, activeStepIndex]);

  useEffect(() => {
    if (!currentStep) {
      consoleWarning(
        `Coach cannot find a step at index ${activeStepIndex} in ${steps.length} steps. Provide a non-empty steps array and a valid step or defaultStep index.`,
      );
    }
  }, [activeStepIndex, currentStep, steps.length]);

  useEffect(() => {
    // Show warning for missing triggers if the tour is active
    if (!open || !currentStep) return;
    missingTriggersWarning(
      activeStepIndex,
      steps.length,
      currentStep,
      stepElement,
    );
  }, [open, activeStepIndex, steps.length, currentStep, stepElement]);

  useEffect(() => {
    // Warn if the current step is an anchor type but its anchor element is not found
    if (isAnchorResolved && !anchorEl && currentStep) {
      consoleWarning(
        `Coach step "${currentStep.id}" cannot find its anchor. Attach anchorRef to a mounted element before showing this step.`,
      );
    }
  }, [isAnchorResolved, anchorEl, currentStep]);

  const labelledBy = currentStep?.["aria-labelledby"] ?? titleId;

  // Get the size and width of the current step, with default values if not specified
  const getStepSize = () => currentStep?.size ?? "medium";
  const getStepWidth = () => currentStep?.width ?? "medium";

  const setStep = useCallback(
    (nextStep: number) => {
      if (stepProp === undefined) {
        setUncontrolledStep(nextStep);
      }
      onStepChange?.(nextStep);
    },
    [stepProp, onStepChange],
  );

  const pendingTriggerRef = useRef<CoachTourTrigger | null>(null);

  const openTour = useCallback(
    (trigger?: CoachTourTrigger) => {
      pendingTriggerRef.current = trigger ?? null;
      setOpen(true);
    },
    [setOpen],
  );

  // Restore focus when the tour closes (or unmounts while open): beacon first, then its anchor, then the element focused before opening.
  useClientLayoutEffect(() => {
    if (!open) {
      return;
    }

    const trigger = pendingTriggerRef.current;
    const previous = document.activeElement;
    pendingTriggerRef.current = null;

    return () => {
      queueMicrotask(() => {
        const active = document.activeElement;
        // Don't steal focus if it already moved somewhere meaningful.
        if (active && active !== document.body) {
          return;
        }

        const target = [
          trigger?.element,
          // oxlint-disable-next-line react-hooks/exhaustive-deps -- Read the anchor at close time, since it may have remounted while the tour was open.
          trigger?.anchorRef?.current,
          previous,
        ].find(canReceiveFocus);
        (target as HTMLElement | undefined)?.focus({ preventScroll: true });
      });
    };
  }, [open]);

  const endTour = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const goToNextStep = useCallback(() => {
    if (activeStepIndex === steps.length - 1) {
      onFinish?.();
      endTour();
      return;
    }
    setStep(activeStepIndex + 1);
  }, [activeStepIndex, endTour, onFinish, setStep, steps.length]);

  const goToPreviousStep = useCallback(() => {
    if (activeStepIndex > 0) {
      setStep(activeStepIndex - 1);
    }
  }, [activeStepIndex, setStep]);

  const handleEscapeKeyDown = (event: Event) => {
    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    endTour();
  };

  const getNextAndPreviousTriggers = useCallback(() => {
    const popup = stepRef.current;
    if (!popup || popup.dataset.coachStepId !== currentStep?.id) {
      return { nextTrigger: null, previousTrigger: null };
    }

    const nextTriggers = popup.querySelectorAll<HTMLElement>(
      "[data-coach-next-trigger]",
    );
    const previousTriggers = popup.querySelectorAll<HTMLElement>(
      "[data-coach-previous-trigger]",
    );

    return {
      nextTrigger: nextTriggers[nextTriggers.length - 1] ?? null,
      previousTrigger: previousTriggers[previousTriggers.length - 1] ?? null,
    };
  }, [currentStep?.id]);

  const handleArrowKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    // Let editable content and nested widgets handle their own arrow keys first.
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      (target instanceof HTMLElement && target.isContentEditable) ||
      (target instanceof Element &&
        target.closest(
          'input, textarea, select, [role="textbox"], [role="combobox"]',
        ))
    ) {
      return;
    }

    const { nextTrigger, previousTrigger } = getNextAndPreviousTriggers();

    if (event.key === "ArrowRight" && activeStepIndex < steps.length - 1) {
      event.preventDefault();
      nextTrigger?.click?.();
    } else if (event.key === "ArrowLeft" && activeStepIndex > 0) {
      event.preventDefault();
      previousTrigger?.click?.();
    }
  };

  const getInitialFocus = useCallback(() => {
    const popup = stepRef.current;
    if (!popup || popup.dataset.coachStepId !== currentStep?.id) {
      return null;
    }

    const nextTriggers = popup.querySelectorAll<HTMLElement>(
      "[data-coach-next-trigger]",
    );
    const closeTriggers = popup.querySelectorAll<HTMLElement>(
      "[data-coach-close-trigger]",
    );
    const trigger =
      nextTriggers[nextTriggers.length - 1] ??
      closeTriggers[closeTriggers.length - 1];

    if (!trigger) return null;

    // Prevent focus from interrupting the smooth scroll to the anchor.
    trigger.focus?.({ preventScroll: true });

    // Returns undefined to override the default focus behavior of the FocusBoundary and Dialog components, and null to indicate no initial focus should be set.
    return popup.contains(popup.ownerDocument.activeElement) ? undefined : null;
  }, [currentStep?.id]);

  // Render the current step based on its type (dialog or anchor). Only called while the tour is shown.
  const renderCurrentStep = () => {
    if (!currentStep) {
      return null;
    }

    // Progress is hidden with a single step, so the title takes its place in the top bar.
    const titleInTopBar = steps.length === 1 && !!currentStep.title;
    const title = currentStep.title && (
      <CoachTitle>{currentStep.title}</CoachTitle>
    );

    // Default content for a step
    const defaultStepContent = (
      <CoachStep>
        <div className="aksel-coach__top-bar">
          {titleInTopBar ? title : <CoachProgress />}
          <Spacer />
          <CoachCloseTrigger data-coach-top-close-trigger>
            <Button
              size="small"
              icon={<XMarkIcon title={translate("close")} />}
              variant="tertiary"
              data-color="neutral"
            />
          </CoachCloseTrigger>
        </div>
        {currentStep?.image && <CoachImage>{currentStep.image}</CoachImage>}
        {!titleInTopBar && title}
        {currentStep?.description && (
          <CoachDescription>{currentStep.description}</CoachDescription>
        )}
        <CoachFooter>
          {activeStepIndex > 0 && (
            <CoachPreviousTrigger>
              <Button size={getStepSize()} variant="secondary">
                {translate("previous")}
              </Button>
            </CoachPreviousTrigger>
          )}
          <CoachNextTrigger>
            <Button size={getStepSize()} variant="primary">
              {translate(
                activeStepIndex === steps.length - 1 ? "close" : "next",
              )}
            </Button>
          </CoachNextTrigger>
        </CoachFooter>
      </CoachStep>
    );

    // Render custom step if renderStep is provided
    const renderedStep = renderStep?.(
      {
        id: currentStep.id,
        title: currentStep.title,
        description: currentStep.description,
        image: currentStep.image,
      },
      {
        defaultContent: defaultStepContent,
        index: activeStepIndex,
        totalSteps: steps.length,
        stepType: currentStep.type,
        isFirst: activeStepIndex === 0,
        isLast: activeStepIndex === steps.length - 1,
      },
    );

    // Step content, either custom rendered or default content
    const stepContent =
      renderedStep === undefined ? defaultStepContent : renderedStep;

    if (stepContent === null) {
      return null;
    }

    if (currentStep?.type === "dialog" || (isAnchorResolved && !anchorEl)) {
      return (
        <Dialog
          open={true}
          size={getStepSize()}
          onOpenChange={(_open, event) => {
            if (event.type === "keydown") {
              handleEscapeKeyDown(event);
            }
          }}
        >
          <Dialog.Popup
            key={currentStep.id}
            // Keep focus trapped without locking scroll, so dialog-to-anchor transitions can scroll freely.
            modal="trap-focus"
            withBackdrop
            ref={mergedStepRef}
            data-coach-step-id={currentStep.id}
            initialFocusTo={getInitialFocus}
            returnFocusTo={disableReturnFocus}
            onKeyDown={handleArrowKeyDown}
            width={getStepWidth()}
            aria-labelledby={labelledBy}
            closeOnOutsideClick={false}
          >
            <Dialog.Body
              className="aksel-coach__dialog-body"
              data-coach-step-size={getStepSize()}
            >
              {stepContent}
            </Dialog.Body>
          </Dialog.Popup>
        </Dialog>
      );
    }

    if (currentStep?.type === "anchor" && anchorEl) {
      return (
        <Portal
          key={currentStep.id}
          rootElement={modalContext?.modalRef.current}
        >
          <FocusGuards>
            <FocusBoundary
              loop
              trapped
              modal
              initialFocus={getInitialFocus}
              returnFocus={false}
            >
              <DismissableLayer
                asChild
                onEscapeKeyDown={handleEscapeKeyDown}
                safeZone={{ anchor: anchorEl }}
              >
                <CoachAnchor
                  ref={mergedStepRef}
                  anchor={anchorEl}
                  {...resolveAnchorPlacements(currentStep)}
                  beaconOffset={currentStep.beaconOffset ?? 0}
                  offset={currentStep.offset ?? 4}
                  data-coach-step-id={currentStep.id}
                  onKeyDown={handleArrowKeyDown}
                  role="dialog"
                  aria-labelledby={labelledBy}
                  aria-modal={true}
                >
                  <div
                    className="aksel-coach__anchor-content"
                    data-coach-step-size={getStepSize()}
                    data-coach-step-width={getStepWidth()}
                  >
                    {stepContent}
                  </div>
                </CoachAnchor>
              </DismissableLayer>
            </FocusBoundary>
          </FocusGuards>
        </Portal>
      );
    }

    return null;
  };

  return (
    <CoachContextProvider
      showTour={open}
      openTour={openTour}
      currentStepSize={getStepSize()}
      onClose={endTour}
      currentStep={currentStep ?? null}
      currentStepIndex={activeStepIndex}
      totalSteps={steps.length}
      goToNextStep={goToNextStep}
      goToPreviousStep={goToPreviousStep}
      titleId={titleId}
      setTitleId={setTitleId}
      coachTranslations={translations}
    >
      {children}
      {open && renderCurrentStep()}
    </CoachContextProvider>
  );
};

/**
 * Guides the user through a sequence of steps, anchored to elements or shown as dialogs.
 *
 * @see 🏷️ {@link CoachProps}
 * @example
 * ```tsx
 * <Coach
 *   steps={[
 *     { id: "welcome", type: "dialog", title: "Welcome!" },
 *     { id: "start", type: "anchor", anchorRef: buttonRef, title: "Start here." },
 *   ]}
 * >
 *   <Button ref={buttonRef}>Start</Button>
 *   <Coach.Beacon anchorRef={buttonRef} />
 * </Coach>
 * ```
 */
const Coach = Object.assign(CoachRoot, {
  /**
   * @see 🏷️ {@link CoachStepProps}
   */
  Step: CoachStep,
  /**
   * @see 🏷️ {@link CoachTitleProps}
   */
  Title: CoachTitle,
  /**
   * @see 🏷️ {@link CoachDescriptionProps}
   */
  Description: CoachDescription,
  /**
   * @see 🏷️ {@link CoachCloseTriggerProps}
   */
  CloseTrigger: CoachCloseTrigger,
  /**
   * @see 🏷️ {@link CoachProgressProps}
   */
  Progress: CoachProgress,
  /**
   * @see 🏷️ {@link CoachNextTriggerProps}
   */
  NextTrigger: CoachNextTrigger,
  /**
   * @see 🏷️ {@link CoachPreviousTriggerProps}
   */
  PreviousTrigger: CoachPreviousTrigger,
  /**
   * @see 🏷️ {@link CoachFooterProps}
   */
  Footer: CoachFooter,
  /**
   * @see 🏷️ {@link CoachImageProps}
   */
  Image: CoachImage,
  /**
   * @see 🏷️ {@link CoachBeaconProps}
   */
  Beacon: CoachBeacon,
});

export {
  Coach,
  CoachBeacon,
  CoachCloseTrigger,
  CoachDescription,
  CoachFooter,
  CoachImage,
  CoachNextTrigger,
  CoachPreviousTrigger,
  CoachProgress,
  CoachStep,
  CoachTitle,
};

export type {
  CoachAnchorStep,
  CoachBeaconProps,
  CoachCloseTriggerProps,
  CoachDescriptionProps,
  CoachDialogStep,
  CoachFooterProps,
  CoachImageProps,
  CoachNextTriggerProps,
  CoachPreviousTriggerProps,
  CoachProgressProps,
  CoachProps,
  CoachSingleStepProps,
  CoachStepBase,
  CoachStepItem,
  CoachStepProps,
  CoachStepTarget,
  CoachTitleProps,
  CoachTourProps,
};
