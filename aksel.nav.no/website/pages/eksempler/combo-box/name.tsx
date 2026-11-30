import { Button, VStack } from "@navikt/ds-react";
import { ComboboxSingle } from "@navikt/ds-react/PREVIEW";
import { withDsExample } from "@/web/examples/withDsExample";

const Example = () => {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        alert(`Valgt land: ${formData.get("land")}`);
      }}
    >
      <VStack gap="space-32">
        <ComboboxSingle
          label="Velg land"
          options={countries}
          controlMaxWidth="12rem"
          name="land"
        />
        <div>
          <Button type="submit">Send</Button>
        </div>
      </VStack>
    </form>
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
  index: 6,
  desc: "Bruk `name` når den valgte verdien skal inkluderes ved innsending av et skjema.",
};
