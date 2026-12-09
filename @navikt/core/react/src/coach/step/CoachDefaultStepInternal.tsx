import React from "react";
import { XMarkIcon } from "@navikt/aksel-icons";
import { Button } from "../../button";
import Spacer from "../../primitives/stack/Spacer";
import { useI18n } from "../../utils/i18n/i18n.hooks";
import type { CoachStepItem } from "../Coach.types";
import { CoachDescription } from "../description/CoachDescription";
import { CoachFooter } from "../footer/CoachFooter";
import { CoachImage } from "../image/CoachImage";
import { CoachProgress } from "../progress/CoachProgress";
import { useCoachContext } from "../root/CoachRoot.context";
import { CoachTitle } from "../title/CoachTitle";
import { CoachCloseTrigger } from "../trigger/CoachCloseTrigger";
import { CoachNextTrigger } from "../trigger/CoachNextTrigger";
import { CoachPreviousTrigger } from "../trigger/CoachPreviousTrigger";
import { CoachStep } from "./CoachStep";

interface CoachDefaultStepInternalProps {
  step: CoachStepItem;
}

const CoachDefaultStepInternal = ({ step }: CoachDefaultStepInternalProps) => {
  const { currentStepIndex, currentStepSize, totalSteps, coachTranslations } =
    useCoachContext();
  const translate = useI18n("Coach", coachTranslations);

  // Progress is hidden with a single step, so the title takes its place in the top bar.
  const titleInTopBar = totalSteps === 1 && !!step.title;
  const title = step.title && <CoachTitle>{step.title}</CoachTitle>;

  return (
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
      {step.image && <CoachImage>{step.image}</CoachImage>}
      {!titleInTopBar && title}
      {step.description && (
        <CoachDescription>{step.description}</CoachDescription>
      )}
      <CoachFooter>
        {currentStepIndex > 0 && (
          <CoachPreviousTrigger>
            <Button size={currentStepSize} variant="secondary">
              {translate("previous")}
            </Button>
          </CoachPreviousTrigger>
        )}
        <CoachNextTrigger>
          <Button size={currentStepSize} variant="primary">
            {translate(currentStepIndex === totalSteps - 1 ? "close" : "next")}
          </Button>
        </CoachNextTrigger>
      </CoachFooter>
    </CoachStep>
  );
};

export { CoachDefaultStepInternal };
export type { CoachDefaultStepInternalProps };
