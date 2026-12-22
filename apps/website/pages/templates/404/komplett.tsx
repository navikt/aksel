import { BugIcon } from "@navikt/aksel-icons";
import {
  BodyShort,
  Button,
  Heading,
  Link,
  List,
  Page,
  VStack,
} from "@navikt/ds-react";
import { withDsExample } from "@/web/examples/withDsExample";
import {
  Env,
  Footer,
  Header,
  useDekorator,
} from "../../../components/website-modules/examples/__parts/Dekorator";

const Example = () => {
  useDekorator();

  return (
    <Page footer={<Footer />}>
      <Header />
      <Page.Block as="main" width="text" gutters>
        <VStack
          gap="space-64"
          paddingBlock="space-64 space-80"
          data-aksel-template="404-v4"
        >
          <VStack gap="space-48" align="start">
            <div>
              <Heading level="1" size="large" spacing>
                Beklager, vi fant ikke siden
              </Heading>
              <BodyShort spacing>
                Denne siden kan være slettet eller flyttet, eller det er en feil
                i lenken.
              </BodyShort>
              <List>
                <List.Item>Bruk gjerne søket eller menyen</List.Item>
                <List.Item>
                  <Link href="#">Gå til forsiden</Link>
                </List.Item>
              </List>
            </div>
            <Button as="a" href="#">
              Gå til Min side
            </Button>
            <Link href="#">
              <BugIcon aria-hidden />
              Meld gjerne fra om at lenken ikke virker
            </Link>
          </VStack>

          <div>
            <Heading level="2" size="large" spacing>
              Page not found
            </Heading>
            <BodyShort spacing>
              The page you requested cannot be found.
            </BodyShort>
            <BodyShort>
              Go to the <Link href="#">front page</Link>, or use one of the
              links in the menu.
            </BodyShort>
          </div>
          <Link href="#">
            <BugIcon aria-hidden />
            Please report if the link does not work
          </Link>
        </VStack>
      </Page.Block>
      <Env />
    </Page>
  );
};

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example, {
  theme: {
    forcedTheme: "light",
    switch: false,
  },
  variant: "fullscreen",
});

/* Storybook story */
export const Demo = {
  render: Example,
  parameters: { layout: "fullscreen" },
};

export const args: ExampleArgsT = {
  index: 0,
  title: "Komplett",
  desc: "I sin fullstendige form kan en 404-side inneholde tittel, feilmelding, løsningsforslag, CTA, tilbakemeldingsfunksjon og flere språk.",
};
