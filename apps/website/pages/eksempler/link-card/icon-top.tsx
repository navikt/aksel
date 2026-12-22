import { BandageIcon } from "@navikt/aksel-icons";
import { LinkCard } from "@navikt/ds-react";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <LinkCard iconPosition="top">
      <LinkCard.Icon>
        <BandageIcon fontSize="2rem" />
      </LinkCard.Icon>
      <LinkCard.Title>
        <LinkCard.Anchor href="/eksempel">Sykepenger</LinkCard.Anchor>
      </LinkCard.Title>
      <LinkCard.Description>
        Erstatter inntekten din når du ikke kan jobbe på grunn av sykdom eller
        skade.
      </LinkCard.Description>
    </LinkCard>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example);

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 9,
  title: "Ikon over tittelen",
  desc: 'Bruk iconPosition="top" for å plassere LinkCard.Icon over tittelen.',
};
