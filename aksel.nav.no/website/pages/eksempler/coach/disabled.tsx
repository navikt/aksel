import { useRef } from "react";
import { Button, HStack } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const opprettRef = useRef<HTMLButtonElement>(null);

  return (
    <HStack gap="space-12">
      <Coach
        type="dialog"
        title="Velkommen til oppgavelisten!"
        description="Her får du oversikt over oppgavene dine. Vi viser deg hvordan du legger til oppgaver og finner dem som gjenstår."
      >
        <Coach.Beacon disabled>
          <Button ref={opprettRef}>Opprett oppgave (beacon)</Button>
        </Coach.Beacon>
      </Coach>
      <Coach
        type="dialog"
        title="Velkommen til oppgavelisten!"
        description="Her får du oversikt over oppgavene dine. Vi viser deg hvordan du legger til oppgaver og finner dem som gjenstår."
      >
        <Coach.Trigger disabled>
          <Button ref={opprettRef}>Opprett oppgave (trigger)</Button>
        </Coach.Trigger>
      </Coach>
    </HStack>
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
