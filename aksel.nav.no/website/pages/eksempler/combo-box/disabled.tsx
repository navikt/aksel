import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <ComboboxSingle
      label="Velg land"
      options={countries}
      defaultValue="no"
      controlMaxWidth="12rem"
      disabled
    />
  );
};

const countries = [
  { label: "Norge", value: "no" },
  { label: "Finland", value: "fi" },
  { label: "Sverige", value: "se" },
  { label: "Danmark", value: "dk" },
  { label: "Island", value: "is" },
  { label: "Grønland", value: "gl" },
  { label: "Færøyene", value: "fo" },
  { label: "Åland", value: "ax" },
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
  index: 99,
  desc: "Vi fraråder bruk av disabled state. Vurder om du trenger å vise feltet i det hele tatt, om du heller kan bruke `readOnly`, eller bare kan skrive det ut i ren tekst.",
};
