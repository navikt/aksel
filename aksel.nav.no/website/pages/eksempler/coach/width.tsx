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
            title: "Medium bredde",
            description:
              "Standard bredde for dialogen i en Coach for de fleste brukstilfeller.",
          },
          {
            id: "step-2",
            type: "anchor",
            anchorEl: mediumEl,
            title: "Medium bredde",
            description:
              "Standard bredde for anchor i en Coach for de fleste brukstilfeller.",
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
            width: "small",
            title: "Liten bredde",
            description: "En smal bredde for dialogen i en Coach.",
          },
          {
            id: "step-2",
            type: "anchor",
            width: "small",
            anchorEl: smallEl,
            title: "Liten bredde",
            description: "En smal bredde for anchor i en Coach.",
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
  index: 2,
};
