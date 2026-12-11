import { useState } from "react";
import { Button, HStack } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const [mediumEl, setMediumEl] = useState<HTMLButtonElement | null>(null);
  const [smallEl, setSmallEl] = useState<HTMLButtonElement | null>(null);

  return (
    <HStack gap="space-16">
      <Coach
        steps={[
          {
            id: "step-1",
            type: "dialog",
            title: "Medium størrelse",
            description:
              "Dette er standard størrelse for dialogen i en Coach med normal padding og tekststørrelse.",
          },
          {
            id: "step-2",
            type: "anchor",
            anchorEl: mediumEl,
            title: "Medium størrelse",
            description:
              "Dette er standard størrelse for anchor i en Coach med normal padding og tekststørrelse.",
          },
        ]}
      >
        <Button ref={setMediumEl}>Medium (standard)</Button>
        <Coach.Beacon anchorEl={mediumEl} />
      </Coach>
      <Coach
        steps={[
          {
            id: "step-1",
            type: "dialog",
            size: "small",
            title: "Liten størrelse",
            description:
              "Dette er liten størrelse for dialogen i en Coach med mindre padding og tekststørrelse.",
          },
          {
            id: "step-2",
            type: "anchor",
            size: "small",
            anchorEl: smallEl,
            title: "Liten størrelse",
            description:
              "Dette er liten størrelse for anchor i en Coach med mindre padding og tekststørrelse.",
          },
        ]}
      >
        <Button ref={setSmallEl}>Small</Button>
        <Coach.Beacon anchorEl={smallEl} />
      </Coach>
    </HStack>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example);

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 1,
};
