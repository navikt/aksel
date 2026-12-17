import type { Meta, StoryFn, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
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
import { ToggleGroup } from "../toggle-group";
import { BodyShort } from "../typography";
import { Coach, type CoachBeacon } from "./index";

export default {
  title: "ds-react/Coach",
  component: Coach,
  parameters: {
    chromatic: { disable: true },
  },
  decorators: [
    (Story, { parameters }) =>
      parameters.layout === "fullscreen" ? (
        <div style={{ display: "grid", placeItems: "center", minHeight: 560 }}>
          <Story />
        </div>
      ) : (
        <div style={{ minHeight: "5000px" }}>
          <Story />
        </div>
      ),
  ],
} satisfies Meta<typeof Coach>;

export const CoachAnchor: StoryFn<typeof Coach> = () => {
  const [createEl, setCreateEl] = useState<HTMLButtonElement | null>(null);
  const [reviewEl, setReviewEl] = useState<HTMLButtonElement | null>(null);

  return (
    <HStack gap="space-16">
      <Button ref={setReviewEl}>Review</Button>
      <Coach
        steps={[
          {
            id: "step-1",
            type: "anchor",
            anchorEl: createEl,
            title: "Create",
            description: "Start by creating a new item.",
          },
          {
            id: "step-2",
            type: "anchor",
            anchorEl: reviewEl,
            placement: "bottom-start",
            title: "Review",
            description: "Review your item before submitting it.",
          },
        ]}
      >
        <Button ref={setCreateEl}>Create</Button>
        <Coach.Beacon anchorEl={createEl} placement="right" />
      </Coach>
    </HStack>
  );
};

export const MissingAnchor: StoryFn<typeof Coach> = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "step-1",
          type: "anchor",
          anchorEl,
          title: "Anchor",
          description: "This step has a valid anchor.",
        },
        {
          id: "step-2",
          type: "anchor",
          anchorEl: null,
          placement: "bottom-start",
          title: "Missing anchor",
          description: "This step has a missing anchor.",
        },
      ]}
    >
      <Button ref={setAnchorEl}>Create</Button>
      <Coach.Beacon anchorEl={anchorEl} />
    </Coach>
  );
};

export const CoachDialog: StoryFn<typeof Coach> = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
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
        <Button ref={setButtonEl}>Next step</Button>
        {!finished && <Coach.Beacon anchorEl={buttonEl} />}
      </Coach>
      <BodyShort>
        {finished ? "Tour completed" : "Tour not completed"}
      </BodyShort>
    </HStack>
  );
};

export const CoachMixed: StoryFn<typeof Coach> = () => {
  const [dashboardEl, setDashboardEl] = useState<HTMLButtonElement | null>(
    null,
  );
  const [settingsEl, setSettingsEl] = useState<HTMLButtonElement | null>(null);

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
            anchorEl: dashboardEl,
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
            anchorEl: settingsEl,
            placement: "left",
            width: "small",
            size: "small",
            title: "Settings",
            description: "This tour takes 30 seconds.",
          },
        ]}
      >
        <Button ref={setDashboardEl}>Dashboard</Button>
        <Coach.Beacon anchorEl={dashboardEl} />
      </Coach>
      <HStack justify="end" width="100%">
        <Button ref={setSettingsEl}>Settings</Button>
      </HStack>
    </VStack>
  );
};

export const SizeAndWidth: StoryObj<Pick<Coach.StepItem, "size" | "width">> = {
  render: (props) => {
    const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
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
            anchorEl: buttonEl,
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
        <Button ref={setButtonEl}>Button</Button>
        <Coach.Beacon anchorEl={buttonEl} />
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

export const CustomStepContent: StoryFn<typeof Coach> = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "default",
          type: "dialog",
          title: "Default layout",
          description: "This step uses the standard layout.",
        },
        {
          id: "direct",
          type: "dialog",
          content: (
            <>
              <Coach.Title>Direct custom content</Coach.Title>
              <Coach.Description>
                This layout is a React node.
              </Coach.Description>
              <Coach.Footer>
                <Coach.PreviousTrigger>
                  <Button variant="secondary">Forrige</Button>
                </Coach.PreviousTrigger>
                <Coach.NextTrigger>
                  <Button>Neste</Button>
                </Coach.NextTrigger>
              </Coach.Footer>
            </>
          ),
        },
        {
          id: "callback",
          type: "anchor",
          anchorEl: buttonEl,
          content: ({ isLast }) => (
            <>
              <Coach.Title>Callback custom content</Coach.Title>
              <Coach.Description>
                The callback receives the current step position.
              </Coach.Description>
              <Coach.Footer>
                <Coach.PreviousTrigger>
                  <Button variant="secondary">Forrige</Button>
                </Coach.PreviousTrigger>
                {isLast ? (
                  <Coach.CloseTrigger>
                    <Button>Lukk</Button>
                  </Coach.CloseTrigger>
                ) : (
                  <Coach.NextTrigger>
                    <Button>Neste</Button>
                  </Coach.NextTrigger>
                )}
              </Coach.Footer>
            </>
          ),
        },
      ]}
    >
      <Button ref={setButtonEl}>Feature</Button>
      <Coach.Beacon anchorEl={buttonEl} />
    </Coach>
  );
};

CustomStepContent.storyName = "Mixed default and custom step content";
CustomStepContent.parameters = {
  docs: {
    description: {
      story:
        "Mixes the default layout with custom content supplied as a React node and as a position-aware callback.",
    },
  },
};

export const Beacon: StoryObj<typeof CoachBeacon> = {
  render: (props) => {
    const [selected, setSelected] = useState(["Nittedal", "Arendal"]);
    const [toggleGroupEl, setToggleGroupEl] = useState<HTMLDivElement | null>(
      null,
    );
    const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
    const [chipsEl, setChipsEl] = useState<HTMLUListElement | null>(null);
    const [guidePanelEl, setGuidePanelEl] = useState<HTMLDivElement | null>(
      null,
    );
    const [expansionCardEl, setExpansionCardEl] =
      useState<HTMLDivElement | null>(null);
    const [infoCardEl, setInfoCardEl] = useState<HTMLDivElement | null>(null);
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
            ref={setToggleGroupEl}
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
          <Coach.Beacon anchorEl={toggleGroupEl} {...beaconProps} />
          <Button
            ref={setButtonEl}
            onClick={() => console.log("Button clicked")}
          >
            Click me
          </Button>
          <Coach.Beacon anchorEl={buttonEl} {...beaconProps} />
          <Chips ref={setChipsEl}>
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
          <Coach.Beacon anchorEl={chipsEl} {...beaconProps} />
          <GuidePanel ref={setGuidePanelEl}>
            Saksbehandlingstiden varierer fra kommune til kommune. Hvis det går
            mer enn X måneder siden du søkte, skal du få brev om at
            saksbehandlingstiden er forlenget.
          </GuidePanel>
          <Coach.Beacon anchorEl={guidePanelEl} {...beaconProps} />
          <ExpansionCard
            ref={setExpansionCardEl}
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
            anchorEl={expansionCardEl}
            onClick={() => console.log("Coach dot clicked")}
            {...beaconProps}
          />
          <InfoCard ref={setInfoCardEl} data-color="info">
            <InfoCard.Header>
              <InfoCard.Title>Fremhevet informasjon</InfoCard.Title>
            </InfoCard.Header>
            <InfoCard.Content>
              InfoCard brukes for å fremheve informasjon på en side, uten at det
              er like kritisk som en alert.
            </InfoCard.Content>
          </InfoCard>
          <Coach.Beacon anchorEl={infoCardEl} {...beaconProps} />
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
    const [infoCardEl, setInfoCardEl] = useState<HTMLDivElement | null>(null);

    return (
      <>
        <Coach
          steps={[
            {
              id: "info",
              type: "anchor",
              anchorEl: infoCardEl,
              title: "Viktig Coachmark-informasjon",
            },
          ]}
          defaultActiveStep={0}
        />
        <InfoCard ref={setInfoCardEl} data-color="info">
          <InfoCard.Header>
            <InfoCard.Title>Fremhevet informasjon</InfoCard.Title>
          </InfoCard.Header>
          <InfoCard.Content>
            Arbitrært infocard uten noe spesifikk informasjon
          </InfoCard.Content>
        </InfoCard>
      </>
    );
  },
};

type AnchorPlacementArgs = Pick<
  Coach.AnchorStep,
  "beaconPlacement" | "placement" | "beaconOffset" | "offset"
>;

/**
 * Open anchor step showing the beacon on the chosen side of the anchor, with the popup arrow pointing at it.
 */
export const AnchorPlacement: StoryObj<AnchorPlacementArgs> = {
  render: (args) => {
    const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

    return (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          height: "100vh",
        }}
      >
        <Coach
          defaultActiveStep={0}
          steps={[
            {
              id: "plassering",
              type: "anchor",
              anchorEl: buttonEl,
              title: "Plassering",
              description: "Pilen peker alltid mot beacon.",
              ...args,
            },
          ]}
        >
          <Button ref={setButtonEl}>Anchor</Button>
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
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "enkeltsteg",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Enkeltsteg",
          description: "Dette er en enkeltstående coachmark.",
        },
      ]}
    >
      <Button ref={setButtonEl}>Feature</Button>
      <Coach.Beacon anchorEl={buttonEl} />
    </Coach>
  );
};

export const SingleStepCustomContent: StoryFn<typeof Coach> = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "opprett",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Opprett ny",
          description: "Standardtekst som kan brukes eller overstyres.",
          content: (
            <>
              <Coach.Title>Opprett ny</Coach.Title>
              <Coach.Description>
                Dette innholdet erstatter hele standardoppsettet.
              </Coach.Description>
              <BodyShort>Egendefinert innhold her!</BodyShort>
              <Coach.Footer>
                <Coach.NextTrigger>
                  <Button size="medium" variant="primary">
                    Forstått
                  </Button>
                </Coach.NextTrigger>
              </Coach.Footer>
            </>
          ),
        },
      ]}
    >
      <Button ref={setButtonEl}>Feature</Button>
      <Coach.Beacon anchorEl={buttonEl} />
    </Coach>
  );
};

export const CoachControlled: StoryFn<typeof Coach> = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  return (
    <>
      <Button
        ref={setButtonEl}
        onClick={() =>
          setActiveStep((currentStep) => (currentStep === null ? 0 : null))
        }
      >
        Toggle tour
      </Button>
      <Coach
        activeStep={activeStep}
        onActiveStepChange={setActiveStep}
        steps={[
          {
            id: "kontrollert",
            type: "anchor",
            anchorEl: buttonEl,
            title: "Kontrollert coach",
            description: "Denne coachen styres av state.",
          },
        ]}
      />
    </>
  );
};

export const KeyboardNavigation: StoryFn<typeof Coach> = () => {
  const [dashboardEl, setDashboardEl] = useState<HTMLButtonElement | null>(
    null,
  );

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
          anchorEl: dashboardEl,
          title: "Dashboard",
          description: <Search label="Search" />,
        },
      ]}
    >
      <Button ref={setDashboardEl}>Dashboard</Button>
      <Coach.Beacon anchorEl={dashboardEl} />
    </Coach>
  );
};

type BeaconArgs = Pick<Coach.Beacon.Props, "placement">;
type TourArgs = Pick<Coach.Props, "defaultActiveStep">;

const snapshotParameters = {
  layout: "fullscreen",
  chromatic: { disable: false },
};

function TourPreview({ defaultActiveStep, placement }: TourArgs & BeaconArgs) {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      defaultActiveStep={defaultActiveStep}
      steps={[
        {
          id: "welcome",
          type: "dialog",
          title: "Welcome to the dashboard",
          description: "Take a quick tour to see what you can do here.",
        },
        {
          id: "create",
          type: "anchor",
          anchorEl,
          placement: "bottom",
          title: "Create an item",
          description: "Use this button to add an item to your dashboard.",
        },
        {
          id: "finish",
          type: "dialog",
          title: "You’re ready to go",
          description: "Finish the tour to return to your dashboard.",
        },
      ]}
    >
      <Button ref={setAnchorEl}>Create item</Button>
      <Coach.Beacon anchorEl={anchorEl} placement={placement} />
    </Coach>
  );
}

/** The tour is closed, with a beacon next to the button that it highlights. */
export const BeaconSnapshot: StoryObj<BeaconArgs> = {
  render: (args) => <TourPreview {...args} />,
  args: { placement: "right" },
  parameters: { ...snapshotParameters, controls: { disable: true } },
};

/** An anchored step shows a beacon and an arrow pointing to it. */
export const Anchor: StoryObj<TourArgs> = {
  render: (args) => <TourPreview {...args} />,
  args: { defaultActiveStep: 1 },
  parameters: snapshotParameters,
};

/** A single-step tour opens in a centered dialog without a progress indicator. */
export const Dialog: StoryObj = {
  render: () => (
    <Coach
      defaultActiveStep={0}
      steps={[
        {
          id: "overview",
          type: "dialog",
          title: "Your dashboard",
          description: "Find your saved items and recent changes in one place.",
        },
      ]}
    />
  ),
  parameters: snapshotParameters,
};

/** The first step shows progress and a Next button, but no Previous button. */
export const FirstStep: StoryObj<TourArgs> = {
  ...Anchor,
  args: { defaultActiveStep: 0 },
};

/** The last step shows Previous and Finish buttons. */
export const LastStep: StoryObj<TourArgs> = {
  ...Anchor,
  args: { defaultActiveStep: 2 },
};

/** Change which side of the button the beacon appears on before the tour opens. */
export const BeaconPlacement: StoryObj<BeaconArgs> = {
  ...BeaconSnapshot,
  argTypes: {
    placement: {
      control: { type: "select" },
      options: ["top", "right", "bottom", "left"],
    },
  },
  parameters: { layout: "fullscreen", chromatic: { disable: true } },
};
