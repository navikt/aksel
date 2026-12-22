import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <ComboboxSingle
      label="Velg land"
      options={groupedCountries}
      controlMaxWidth="12rem"
    />
  );
};

const nordicCountries = [
  { label: "Norge", value: "no" },
  { label: "Finland", value: "fi" },
  { label: "Sverige", value: "se" },
  { label: "Danmark", value: "dk" },
  { label: "Island", value: "is" },
  { label: "Grønland", value: "gl" },
  { label: "Færøyene", value: "fo" },
  { label: "Åland", value: "ax" },
];
const centralEuropeanCountries = [
  { label: "Tyskland", value: "de" },
  { label: "Østerrike", value: "at" },
  { label: "Sveits", value: "ch" },
  { label: "Liechtenstein", value: "li" },
  { label: "Polen", value: "pl" },
  { label: "Tsjekkia", value: "cz" },
  { label: "Slovakia", value: "sk" },
  { label: "Ungarn", value: "hu" },
  { label: "Slovenia", value: "si" },
];
const groupedCountries = [
  {
    label: "Norden",
    id: "group-1",
    options: nordicCountries,
  },
  {
    label: "Sentral-Europa",
    id: "group-2",
    options: centralEuropeanCountries,
  },
];

// EXAMPLES DO NOT INCLUDE CONTENT BELOW THIS LINE
export default withDsExample(Example, {
  variant: "static",
  minHeight: "250px",
});

/* Storybook story */
export const Demo = {
  render: Example,
};

export const args: ExampleArgsT = {
  index: 1,
};
