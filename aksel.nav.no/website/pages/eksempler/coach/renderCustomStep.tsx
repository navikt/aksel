import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@navikt/ds-react";
import { Coach } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

function CustomStep({
  title,
  description,
  image,
  isFirst,
  isLast,
}: {
  title: string;
  description: string;
  image?: ReactNode;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [selected, setSelected] = useState(false);

  return (
    <>
      <Coach.Title>{title}</Coach.Title>
      {image && <Coach.Image>{image}</Coach.Image>}
      <Coach.Progress />
      <Coach.Description>{description}</Coach.Description>
      <Button variant="tertiary" onClick={() => setSelected((value) => !value)}>
        {selected ? "Valgt" : "Velg"}
      </Button>
      <Coach.Footer>
        {!isFirst && (
          <Coach.PreviousTrigger>
            <Button variant="secondary">Forrige</Button>
          </Coach.PreviousTrigger>
        )}
        {isLast ? (
          <Coach.NextTrigger>
            <Button>Fullfør</Button>
          </Coach.NextTrigger>
        ) : (
          <Coach.NextTrigger>
            <Button>Neste</Button>
          </Coach.NextTrigger>
        )}
      </Coach.Footer>
    </>
  );
}

const Example = () => {
  const [buttonEl, setButtonEl] = useState<HTMLButtonElement | null>(null);

  return (
    <Coach
      steps={[
        {
          id: "step-custom-format-dialog",
          type: "dialog",
          title: "Ulikt format",
          description: "Denne dialogen har ulikt format fra standard.",
          content: ({ isFirst, isLast }) => (
            <CustomStep
              title="Ulikt format"
              description="Denne dialogen har ulikt format fra standard."
              isFirst={isFirst}
              isLast={isLast}
            />
          ),
        },
        {
          id: "step-custom-format-anchor",
          type: "anchor",
          anchorEl: buttonEl,
          image: (
            <img
              src="/images/og/blogg/image-1.png"
              alt="Alt-tekst for bilde"
              width="700"
            />
          ),
          title: "Ulikt format",
          description: "Dette anchor-steget har ulikt format fra standard.",
          content: ({ isFirst, isLast }) => (
            <CustomStep
              title="Ulikt format"
              description="Dette anchor-steget har ulikt format fra standard."
              image={
                <img
                  src="/images/og/blogg/image-1.png"
                  alt="Alt-tekst for bilde"
                  width="700"
                />
              }
              isFirst={isFirst}
              isLast={isLast}
            />
          ),
        },
        {
          id: "step-standard-format",
          type: "anchor",
          anchorEl: buttonEl,
          title: "Standard format",
          description: "Dette anchor-steget har standard format.",
        },
      ]}
    >
      <Button ref={setButtonEl}>Lorem ipsum</Button>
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
  index: 5,
};
