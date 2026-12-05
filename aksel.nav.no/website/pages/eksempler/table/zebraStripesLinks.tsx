import { Link, Table } from "@navikt/ds-react";
import { ExternalLinkIcon } from "@navikt/aksel-icons";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <Table size="medium" zebraStripes>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell scope="col">Dokument</Table.HeaderCell>
          <Table.HeaderCell scope="col">Dato</Table.HeaderCell>
          <Table.HeaderCell scope="col">Avsender</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {data.map(({ title, date, sender }) => {
          return (
            <Table.Row key={title}>
              <Table.HeaderCell scope="row">
                <Link href="#" target="_blank" underline={false}>
                  {title}
                  <ExternalLinkIcon aria-hidden />
                </Link>
              </Table.HeaderCell>
              <Table.DataCell>{date}</Table.DataCell>
              <Table.DataCell>{sender}</Table.DataCell>
            </Table.Row>
          );
        })}
      </Table.Body>
    </Table>
  );
};

const data = [
  {
    title: "Vedtak om uføretrygd",
    date: "12.11.2026",
    sender: "NAV",
  },
  {
    title: "Legeerklæring",
    date: "03.11.2026",
    sender: "Fastlegen",
  },
  {
    title: "Søknad om barnetrygd",
    date: "28.10.2026",
    sender: "NAV",
  },
  {
    title: "Brev om klagebehandling",
    date: "15.10.2026",
    sender: "NAV Klageinstans",
  },
  {
    title: "Vedtak om sykepenger",
    date: "02.10.2026",
    sender: "NAV",
  },
];

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example);

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 8,
  desc: "Når tabellen inneholder lenker, fjern understreken siden ikonet viser at det er en lenke. Medium størrelse gir radene mer luft.",
};
