import { BodyLong, HStack, HelpText } from "@navikt/ds-react";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <>
      <div>
        <HStack gap="space-4" align="center">
          <BodyLong>Vi kan ikke vise status for søknaden.</BodyLong>

          <HelpText title="Hvorfor kan vi ikke vise status?">
            Det kan for eksempel være fordi søknaden blir behandlet sammen med
            en annen søknad brukeren har sendt, eller fordi brukeren har trukket
            tilbake søknaden.
          </HelpText>
        </HStack>
      </div>
    </>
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
  desc: "Eksempel på bruk av HelpText i fagsystem.",
};
