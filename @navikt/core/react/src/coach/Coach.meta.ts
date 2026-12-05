import type { ComponentMetadata } from "../utils/types/metadata";
import {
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
  CoachTrigger,
} from "./index";

const metadata: ComponentMetadata = {
  name: "Coach",
  components: {
    Coach,
    "Coach.Step": CoachStep,
    "Coach.Beacon": CoachBeacon,
    "Coach.Progress": CoachProgress,
    "Coach.Title": CoachTitle,
    "Coach.Description": CoachDescription,
    "Coach.Footer": CoachFooter,
    "Coach.NextTrigger": CoachNextTrigger,
    "Coach.PreviousTrigger": CoachPreviousTrigger,
    "Coach.CloseTrigger": CoachCloseTrigger,
    "Coach.Trigger": CoachTrigger,
    "Coach.Image": CoachImage,
  },
  keywords: [
    "coach",
    "dialog",
    "popup",
    "step",
    "guide",
    "tutorial",
    "walkthrough",
    "onboarding",
    "tour",
    "coachmark",
  ],
};

export { metadata };
