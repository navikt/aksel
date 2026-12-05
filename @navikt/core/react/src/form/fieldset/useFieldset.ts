import { useContext } from "react";
import { cl } from "../../utils/helpers";
import { CheckboxGroupContext } from "../checkbox/CheckboxGroup.context";
import { RadioGroupContext } from "../radio/RadioGroup.context";
import { containsReadMore, useFormField } from "../useFormField";
import type { FieldsetProps } from "./Fieldset";

/**
 * Handles props for Fieldset in context with parent Fieldset.
 */
export const useFieldset = (props: FieldsetProps, legendId: string) => {
  const formField = useFormField(props, "fieldset");
  const checkboxGroupContext = useContext(CheckboxGroupContext);
  const radioGroupContext = useContext(RadioGroupContext);

  const isOptionGroup = !!(checkboxGroupContext || radioGroupContext);

  // In a Checkbox/Radio group the group's own error is announced once, on
  // the fieldset itself (via `aria-labelledby`), so the options must not
  // repeat that id. A group that only inherits an error from a parent
  // fieldset announces nothing itself, so the inherited error stays on the
  // options. See #5540.
  const announcedErrorId =
    isOptionGroup && formField.showErrorMsg ? formField.errorId : undefined;

  return {
    ...formField,
    disabled: formField.inputProps.disabled ?? false,
    readOnlyIconNeedsTitle: checkboxGroupContext || radioGroupContext,
    announcedErrorId,
    inputProps: {
      ...(isOptionGroup
        ? { "aria-invalid": formField.inputProps["aria-invalid"] }
        : {}),

      // Having both legend and description in labelledby seems to work best, ref. https://mortentollefsen.no/demo/radio-description.html
      // A supplied aria-labelledby is kept as the base, with the group
      // error appended after it, so the error stays associated in both
      // cases. The description id is only added for the default label.
      "aria-labelledby": cl(props["aria-labelledby"] || legendId, {
        [formField.inputDescriptionId]:
          !props["aria-labelledby"] &&
          props.description &&
          !containsReadMore(props.description),
        [formField.errorId]: isOptionGroup && formField.showErrorMsg,
      }),
      // We don't include errorId in labelledby/describedby on a plain
      // fieldset, because it will be included on each input inside.
    },
  };
};
