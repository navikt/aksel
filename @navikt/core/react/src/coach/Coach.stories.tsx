import type { Meta, StoryFn, StoryObj } from "@storybook/react-vite";
import React, { useRef, useState } from "react";
import {
  EnvelopeClosedIcon,
  EnvelopeOpenIcon,
  PaperplaneIcon,
} from "@navikt/aksel-icons";
import { Button } from "../button";
import { Chips } from "../chips";
import { ExpansionCard } from "../expansion-card";
import { Search } from "../form/search";
import { GuidePanel } from "../guide-panel";
import { InfoCard } from "../info-card";
import { HStack, VStack } from "../primitives/stack";
import { Provider } from "../provider";
import { ToggleGroup } from "../toggle-group";
import { BodyShort } from "../typography";
import { en } from "../utils/i18n/locales";
import {
  Coach,
  type CoachAnchorStep,
  type CoachBeacon,
  type CoachStepItem,
} from "./root/CoachRoot";

export default {
  title: "ds-react/Coach",
  component: Coach,
  parameters: {
    chromatic: { disable: true },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: "5000px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Coach>;

export const CoachAnchor: StoryFn<typeof Coach> = () => {
  const createRef = useRef<HTMLButtonElement>(null);
  const reviewRef = useRef<HTMLButtonElement>(null);

  return (
    <HStack gap="space-16">
      <Button ref={reviewRef}>Review</Button>
      <Coach
        steps={[
          {
            id: "step-1",
            type: "anchor",
            anchorRef: createRef,
            title: "Create",
            description: "Start by creating a new item.",
          },
          {
            id: "step-2",
            type: "anchor",
            anchorRef: reviewRef,
            placement: "bottom-start",
            title: "Review",
            description: "Review your item before submitting it.",
          },
        ]}
      >
        <Button ref={createRef}>Create</Button>
        <Coach.Beacon anchorRef={createRef} placement="right" />
      </Coach>
    </HStack>
  );
};

export const MissingAnchor: StoryFn<typeof Coach> = () => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const missingRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      steps={[
        {
          id: "step-1",
          type: "anchor",
          anchorRef,
          title: "Anchor",
          description: "This step has a valid anchor.",
        },
        {
          id: "step-2",
          type: "anchor",
          anchorRef: missingRef,
          placement: "bottom-start",
          title: "Missing anchor",
          description: "This step has a missing anchor.",
        },
      ]}
    >
      <Button ref={anchorRef}>Create</Button>
      <Coach.Beacon anchorRef={anchorRef} />
    </Coach>
  );
};

export const CoachDialog: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [finished, setFinished] = useState(false);

  return (
    <HStack gap="space-16">
      <Coach
        onFinish={() => setFinished(true)}
        steps={[
          {
            id: "step-1",
            type: "dialog",
            title: "Welcome",
            description: "Welcome to the new experience.",
          },
          {
            id: "step-2",
            type: "dialog",
            title: "Changes",
            description: "Here is what changed since last time.",
          },
        ]}
      >
        <Button ref={buttonRef}>Next step</Button>
        {!finished && <Coach.Beacon anchorRef={buttonRef} />}
      </Coach>
      <BodyShort>
        {finished ? "Tour completed" : "Tour not completed"}
      </BodyShort>
    </HStack>
  );
};

export const CoachMixed: StoryFn<typeof Coach> = () => {
  const dashboardRef = useRef<HTMLButtonElement>(null);
  const settingsRef = useRef<HTMLButtonElement>(null);

  return (
    <VStack
      gap="space-16"
      align="start"
      justify="space-between"
      height="5000px"
      width="500px"
    >
      <Coach
        steps={[
          {
            id: "step-1",
            type: "dialog",
            size: "small",
            width: "small",
            image: (
              <img
                src="https://i.pinimg.com/originals/59/54/b4/5954b408c66525ad932faa693a647e3f.jpg"
                alt="Dashboard overview"
              />
            ),
            title: "Dashboard",
            description: "This tour takes 30 seconds.",
          },
          {
            id: "step-2",
            type: "anchor",
            size: "small",
            anchorRef: dashboardRef,
            title: "Dashboard",
            description: "This tour takes 30 seconds.",
            image: (
              <img
                src="https://thefunnybeaver.com/wp-content/uploads/2019/11/funny-grey-blep.jpg"
                alt="Dashboard overview"
              />
            ),
          },
          {
            id: "step-3",
            type: "anchor",
            anchorRef: settingsRef,
            placement: "left",
            width: "small",
            title: "Settings",
            description: "This tour takes 30 seconds.",
            /*image: (
              <img
                src="https://i.pinimg.com/originals/b3/ee/c0/b3eec03459b57860fe1f898b7584683b.jpg"
                alt="Settings overview"
              />
            ),*/
          },
        ]}
      >
        <Button ref={dashboardRef}>Dashboard</Button>
        <Coach.Beacon anchorRef={dashboardRef} />
      </Coach>
      <HStack justify="end" width="100%">
        <Button ref={settingsRef}>Settings</Button>
      </HStack>
    </VStack>
  );
};

export const SizeAndWidth: StoryObj<Pick<CoachStepItem, "size" | "width">> = {
  render: (props) => {
    const buttonRef = useRef(null);
    return (
      <Coach
        steps={[
          {
            id: "render_step",
            type: "dialog",
            title: "This is a title",
            description: "This is some text",
            width: props.width,
            size: props.size,
          },
          {
            id: "render_step_2",
            type: "anchor",
            anchorRef: buttonRef,
            title: "This is a title",
            width: props.width,
            size: props.size,
            description: "This is some text",
            image: (
              <img
                src="https://i.ytimg.com/vi/1M_oZgVBknw/maxresdefault.jpg"
                alt="Render step overview"
              />
            ),
          },
        ]}
      >
        <Button ref={buttonRef}>Button</Button>
        <Coach.Beacon anchorRef={buttonRef} />
      </Coach>
    );
  },
  args: {
    size: "medium",
    width: "medium",
  },
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["small", "medium"],
    },
    width: {
      control: { type: "select" },
      options: ["small", "medium"],
    },
  },
};

export const RenderStep: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      renderStep={(step, context) => {
        if (context.isFirst) {
          return undefined;
        }
        return (
          <Coach.Step>
            <Coach.Title>{step.title}</Coach.Title>
            <Coach.Image>{step.image}</Coach.Image>
            <Coach.Progress />
            <Coach.Description>{step.description}</Coach.Description>
            <Coach.Footer>
              <Coach.PreviousTrigger>
                <Button variant="secondary">Forrige</Button>
              </Coach.PreviousTrigger>
              <Coach.NextTrigger>
                <Button>Lukk</Button>
              </Coach.NextTrigger>
            </Coach.Footer>
          </Coach.Step>
        );
      }}
      steps={[
        {
          id: "render_step",
          type: "dialog",
          title: "Normal step",
          description: "This step demonstrates standard step.",
        },
        {
          id: "render_step_2",
          type: "dialog",
          title: "Render Step",
          description: "This step demonstrates custom renderStep.",
          image: (
            <img
              src="https://i.ytimg.com/vi/1M_oZgVBknw/maxresdefault.jpg"
              alt="Render step overview"
            />
          ),
        },
      ]}
    >
      <Button ref={buttonRef}>Feature</Button>
      <Coach.Beacon anchorRef={buttonRef} />
    </Coach>
  );
};

export const Beacon: StoryObj<typeof CoachBeacon> = {
  render: (props) => {
    const [selected, setSelected] = useState(["Nittedal", "Arendal"]);
    const toggleGroupRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const chipsRef = useRef<HTMLUListElement>(null);
    const guidePanelRef = useRef<HTMLDivElement>(null);
    const expansionCardRef = useRef<HTMLDivElement>(null);
    const infoCardRef = useRef<HTMLDivElement>(null);
    const options = [
      "Lillehammer",
      "Nittedal",
      "Enebakk",
      "Hamar",
      "Arendal",
      "Gjøvik",
    ];

    const beaconProps = { offset: props.offset };

    return (
      <VStack padding="space-40" gap="space-64" align="start">
        <Coach
          steps={[{ id: "explore", type: "dialog", title: "Explore the page" }]}
        >
          <ToggleGroup
            ref={toggleGroupRef}
            defaultValue="lest"
            onChange={console.info}
          >
            <ToggleGroup.Item
              value="ulest"
              icon={<EnvelopeClosedIcon aria-hidden />}
              label="Ulest"
            />
            <ToggleGroup.Item
              value="lest"
              icon={<EnvelopeOpenIcon aria-hidden />}
              label="Lest"
            />
            <ToggleGroup.Item
              value="sendt"
              icon={<PaperplaneIcon aria-hidden />}
              label="Sendt"
            />
          </ToggleGroup>
          <Coach.Beacon anchorRef={toggleGroupRef} {...beaconProps} />
          <Button ref={buttonRef} onClick={() => console.log("Button clicked")}>
            Click me
          </Button>
          <Coach.Beacon anchorRef={buttonRef} {...beaconProps} />
          <Chips ref={chipsRef}>
            {options.map((option) => (
              <Chips.Toggle
                key={option}
                selected={selected.includes(option)}
                onClick={() =>
                  setSelected(
                    selected.includes(option)
                      ? selected.filter((x) => x !== option)
                      : [...selected, option],
                  )
                }
              >
                {option}
              </Chips.Toggle>
            ))}
          </Chips>
          <Coach.Beacon anchorRef={chipsRef} {...beaconProps} />
          <GuidePanel ref={guidePanelRef}>
            Saksbehandlingstiden varierer fra kommune til kommune. Hvis det går
            mer enn X måneder siden du søkte, skal du få brev om at
            saksbehandlingstiden er forlenget.
          </GuidePanel>
          <Coach.Beacon anchorRef={guidePanelRef} {...beaconProps} />
          <ExpansionCard
            ref={expansionCardRef}
            aria-label="Demo med bare tittel"
          >
            <ExpansionCard.Header>
              <ExpansionCard.Title>
                Utbetaling av sykepenger
              </ExpansionCard.Title>
            </ExpansionCard.Header>
            <ExpansionCard.Content>
              <p>Her er innholdet i ekspansjonskortet.</p>
            </ExpansionCard.Content>
          </ExpansionCard>
          <Coach.Beacon
            anchorRef={expansionCardRef}
            onClick={() => console.log("Coach dot clicked")}
            {...beaconProps}
          />
          <InfoCard ref={infoCardRef} data-color="info">
            <InfoCard.Header>
              <InfoCard.Title>Fremhevet informasjon</InfoCard.Title>
            </InfoCard.Header>
            <InfoCard.Content>
              InfoCard brukes for å fremheve informasjon på en side, uten at det
              er like kritisk som en alert.
            </InfoCard.Content>
          </InfoCard>
          <Coach.Beacon anchorRef={infoCardRef} {...beaconProps} />
        </Coach>
      </VStack>
    );
  },
  args: {
    offset: 0,
  },
  argTypes: {
    offset: { control: { type: "number" } },
  },
};

export const A11yDemo: StoryObj<typeof CoachBeacon> = {
  render: () => {
    const infoCardRef = useRef<HTMLDivElement>(null);

    return (
      <VStack padding="space-40" gap="space-64" align="start">
        <Coach
          steps={[
            {
              id: "info",
              type: "anchor",
              anchorRef: infoCardRef,
              title: "Viktig Coachmark-informasjon",
            },
          ]}
          defaultOpen
        >
          {/* <Coach.Beacon anchorRef={infoCardRef} {...beaconProps} /> */}
          <InfoCard ref={infoCardRef} data-color="info">
            <InfoCard.Header>
              <InfoCard.Title>Fremhevet informasjon</InfoCard.Title>
            </InfoCard.Header>
            <InfoCard.Content>
              Arbitrært infocard uten noe spesifikk informasjon
            </InfoCard.Content>
          </InfoCard>
        </Coach>
      </VStack>
    );
  },
};

export const Translations: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const translations = {
    Coach: {
      currentStep: "{current}/{total}",
      next: "Next",
      previous: "Previous",
      close: "Close",
    },
  };
  return (
    <Provider locale={en} translations={translations}>
      <Coach
        steps={[
          {
            id: "progress_translation",
            type: "dialog",
            title: "Progress Translations",
            description: "This step demonstrates translations.",
          },
          {
            id: "progress_translation_2",
            type: "dialog",
            title: "Translation Test",
            description: "See the translation above and on the buttons.",
          },
        ]}
      >
        <Button ref={buttonRef}>Feature</Button>
        <Coach.Beacon anchorRef={buttonRef} />
      </Coach>
    </Provider>
  );
};

type AnchorPlacementArgs = Pick<
  CoachAnchorStep,
  "beaconPlacement" | "placement" | "beaconOffset" | "offset"
>;

/**
 * Open anchor step showing the beacon on the chosen side of the anchor, with the popup arrow pointing at it.
 */
export const AnchorPlacement: StoryObj<AnchorPlacementArgs> = {
  render: (args) => {
    const buttonRef = useRef<HTMLButtonElement>(null);

    return (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          height: "100vh",
        }}
      >
        <Coach
          defaultOpen
          steps={[
            {
              id: "plassering",
              type: "anchor",
              anchorRef: buttonRef,
              title: "Plassering",
              description: "Pilen peker alltid mot beacon.",
              ...args,
            },
          ]}
        >
          <Button ref={buttonRef}>Anchor</Button>
        </Coach>
      </div>
    );
  },
  args: {
    beaconPlacement: "top",
    placement: "top",
    beaconOffset: 0,
    offset: 4,
  },
  argTypes: {
    beaconPlacement: {
      control: { type: "select" },
      options: ["top", "bottom", "left", "right"],
    },
    placement: {
      control: { type: "select" },
      options: [
        "top",
        "top-start",
        "top-end",
        "bottom",
        "bottom-start",
        "bottom-end",
        "left",
        "left-start",
        "left-end",
        "right",
        "right-start",
        "right-end",
      ],
    },
    beaconOffset: { control: { type: "number" } },
    offset: { control: { type: "number" } },
  },
};

export const SingleStepAnchor: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <Coach
      open={open}
      onOpenChange={setOpen}
      steps={[
        {
          id: "enkeltsteg",
          type: "anchor",
          anchorRef: buttonRef,
          title: "Enkeltsteg",
          description: "Dette er en enkeltstående coachmark.",
        },
      ]}
    >
      <Button ref={buttonRef}>Feature</Button>
      <Coach.Beacon anchorRef={buttonRef} />
    </Coach>
  );
};

export const SingleStepRenderStep: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      steps={[
        {
          id: "opprett",
          type: "anchor",
          anchorRef: buttonRef,
          title: "Opprett ny",
          description: "Standardtekst som kan brukes eller overstyres.",
        },
      ]}
      renderStep={({ title, description }) => (
        <Coach.Step>
          <Coach.Title>{title}</Coach.Title>
          <Coach.Description>{description}</Coach.Description>
          <BodyShort>Egendefinert innhold her!</BodyShort>
          <Coach.Footer>
            <Coach.NextTrigger>
              <Button size="medium" variant="primary">
                Forstått
              </Button>
            </Coach.NextTrigger>
          </Coach.Footer>
        </Coach.Step>
      )}
    >
      <Button ref={buttonRef}>Feature</Button>
      <Coach.Beacon anchorRef={buttonRef} />
    </Coach>
  );
};

export const CoachControlled: StoryFn<typeof Coach> = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button ref={buttonRef} onClick={() => setOpen((prev) => !prev)}>
        Toggle tour
      </Button>
      <Coach
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            id: "kontrollert",
            type: "anchor",
            anchorRef: buttonRef,
            title: "Kontrollert coach",
            description: "Denne coachen styres av state.",
          },
        ]}
      />
    </>
  );
};

export const KeyboardNavigation: StoryFn<typeof Coach> = () => {
  const dashboardRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      steps={[
        {
          id: "step-1",
          type: "dialog",
          size: "small",
          width: "small",
          image: (
            <img
              src="https://i.pinimg.com/originals/59/54/b4/5954b408c66525ad932faa693a647e3f.jpg"
              alt="Dashboard overview"
            />
          ),
          title: "Dashboard",
          description: <Search label="Search" />,
        },
        {
          id: "step-2",
          type: "anchor",
          size: "small",
          anchorRef: dashboardRef,
          title: "Dashboard",
          description: <Search label="Search" />,
        },
      ]}
    >
      <Button ref={dashboardRef}>Dashboard</Button>
      <Coach.Beacon anchorRef={dashboardRef} />
    </Coach>
  );
};

export const DisabledBeacon: StoryObj<typeof CoachBeacon> = {
  render: (props) => {
    const buttonRef = useRef<HTMLButtonElement>(null);

    return (
      <VStack padding="space-40" gap="space-64" align="start">
        <Coach
          steps={[
            {
              id: "step-1",
              type: "dialog",
              size: "small",
              width: "small",
              title: "Step 1",
              description: "This is the first step",
            },
            {
              id: "step-2",
              type: "dialog",
              size: "small",
              width: "small",
              title: "Step 2",
              description: "This is the second step",
            },
          ]}
        >
          <Button ref={buttonRef} onClick={() => console.log("Button clicked")}>
            Click me (beacon)
          </Button>
          <Coach.Beacon anchorRef={buttonRef} disabled={props.disabled} />
        </Coach>
      </VStack>
    );
  },
  args: {
    disabled: true,
  },
  argTypes: {
    disabled: { control: "boolean" },
  },
};
