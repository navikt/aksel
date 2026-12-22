import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <ComboboxSingle
      label="Velg land"
      options={countries}
      controlMaxWidth="12rem"
      hideLabel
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
  index: 5,
  desc: "Label må være meningsfull selv om den skjules, siden den fortsatt leses av skjermlesere.",
};
