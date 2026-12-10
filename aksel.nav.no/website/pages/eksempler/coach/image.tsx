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
          id: "step-dialog-with-image",
          type: "dialog",
          title: "Dialog med bilde",
          description: "Denne dialogen har et bilde.",
          image: (
            <img
              src="/images/og/blogg/image-1.png"
              alt="Alt-tekst for bilde"
              width="700"
            />
          ),
        },
        {
          id: "step-anchor-with-image-and-close",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Anchor med bilde",
          description:
            "Dette anchoret har et bilde, og en lukkeknapp øverst til høyre.",
          image: (
            <img
              src="/images/og/blogg/image-1.png"
              alt="Alt-tekst for bilde"
              width="700"
            />
          ),
        },
        {
          id: "step-anchor-with-image",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Anchor med bilde",
          description: "Dette anchoret har et bilde.",
          image: (
            <img
              src="/images/og/blogg/image-2.png"
              alt="Alt-tekst for bilde"
              width="700"
            />
          ),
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
  index: 6,
};
