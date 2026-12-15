import { useState } from "react";
import { Button } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "opprett",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Coach med ett steg",
          description: "Denne coachen har kun ett steg.",
        },
      ]}
    >
      <Button ref={setButtonEl}>Opprett oppgave</Button>
      <Coach.Beacon anchorEl={buttonEl} />
    </Coach>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example);

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 4,
};
