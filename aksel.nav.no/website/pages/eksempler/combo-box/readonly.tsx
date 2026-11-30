import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <ComboboxSingle
      label="Velg land"
      options={countries}
      defaultValue="no"
      controlMaxWidth="12rem"
      readOnly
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
  index: 98,
  desc: "Readonly-attributtet gjør at verdien ikke kan endres. Til forskjell fra disabled-felter vil brukere fortsatt kunne tabbe til det, og feltet vil inkluderes når skjemaet sendes inn.",
};
