import { useState } from "react";
import { Button } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const [opprettEl, setOpprettEl] = useState<HTMLButtonElement | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);

  return (
    <>
      <Button onClick={() => setActiveStepIndex(0)} ref={setOpprettEl}>
        Opprett oppgave
      </Button>
      <Coach
        activeStepIndex={activeStepIndex}
        onActiveStepIndexChange={setActiveStepIndex}
        steps={[
          {
            id: "velkommen",
            title: "Velkommen til oppgavelisten!",
            description:
              "Her får du oversikt over oppgavene dine. Vi viser deg hvordan du legger til oppgaver og finner dem som gjenstår.",
          },
          {
            id: "opprett",
            anchor: {
              element: opprettEl,
              placement: "bottom-end",
            },
            title: "Legg til en oppgave",
            description:
              "Bruk denne knappen når du har noe nytt å gjøre. Etter omvisningen kan du prøve å legge til en oppgave selv.",
          },
        ]}
      />
    </>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example, { variant: "full" });

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 7,
  desc: "Du kan kontrollere aktivt steg ved å bruke `activeStepIndex` og `onActiveStepIndexChange`-props på Coach-komponenten. Sett `activeStepIndex` til indeksen til et steg (første steg er `0`) for å åpne omvisningen, eller til `null` for å lukke den.",
};
