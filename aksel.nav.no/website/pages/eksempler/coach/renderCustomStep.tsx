import { useRef } from "react";
import { Button } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Coach
      renderStep={(step, context) => {
        if (context.index === context.totalSteps - 1) {
          return context.defaultContent;
        }
        return (
          <Coach.Step>
            <Coach.Title>{step.title}</Coach.Title>
            {step.image && <Coach.Image>{step.image}</Coach.Image>}
            <Coach.Progress />
            <Coach.Description>{step.description}</Coach.Description>
            <Coach.Footer>
              {context.index > 0 && (
                <Coach.PreviousTrigger>
                  <Button variant="secondary">Forrige</Button>
                </Coach.PreviousTrigger>
              )}
              {context.index === context.totalSteps - 1 ? (
                <Coach.CloseTrigger>
                  <Button>Lukk</Button>
                </Coach.CloseTrigger>
              ) : (
                <Coach.NextTrigger>
                  <Button>Neste</Button>
                </Coach.NextTrigger>
              )}
            </Coach.Footer>
          </Coach.Step>
        );
      }}
      steps={[
        {
          id: "step-custom-format-dialog",
          type: "dialog",
          title: "Ulikt format",
          description: "Denne dialogen har ulikt format fra standard.",
        },
        {
          id: "step-custom-format-anchor",
          type: "anchor",
          anchorRef: buttonRef,
          image: (
            <img
              src="/images/og/blogg/image-1.png"
              alt="Alt-tekst for bilde"
              width="700"
            />
          ),
          title: "Ulikt format",
          description: "Dette anchor-steget har ulikt format fra standard.",
        },
        {
          id: "step-standard-format",
          type: "anchor",
          anchorRef: buttonRef,
          title: "Standard format",
          description: "Dette anchor-steget har standard format.",
        },
      ]}
    >
      <Button ref={buttonRef}>Lorem ipsum</Button>
      <Coach.Beacon anchorRef={buttonRef} />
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
  index: 5,
};
