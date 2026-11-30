import { useState } from "react";
import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  const [value, setValue] = useState<string | null>("no");

  return (
    <ComboboxSingle
      label="Velg land"
      options={countries}
      controlMaxWidth="12rem"
      value={value}
      onChange={setValue}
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
  index: 7,
  desc: "Bruk `defaultValue` hvis du bare vil sette en initiell verdi.",
};
