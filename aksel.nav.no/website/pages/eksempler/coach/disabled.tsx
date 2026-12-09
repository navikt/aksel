import { useRef } from "react";
import { Button } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const opprettRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      steps={[
        {
          id: "velkommen",
          type: "dialog",
          title: "Velkommen til oppgavelisten!",
          description:
            "Her får du oversikt over oppgavene dine. Vi viser deg hvordan du legger til oppgaver og finner dem som gjenstår.",
        },
      ]}
    >
      <Button ref={opprettRef}>Opprett oppgave</Button>
      <Coach.Beacon anchorRef={opprettRef} disabled />
    </Coach>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example, { variant: "full" });

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 8,
};
