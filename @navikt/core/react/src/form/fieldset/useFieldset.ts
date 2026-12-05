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

  return {
    ...formField,
    disabled: formField.inputProps.disabled ?? false,
    readOnlyIconNeedsTitle: checkboxGroupContext || radioGroupContext,
    // In a CheckboxGroup/RadioGroup the group error is announced once, on
    // the fieldset itself. Outside a group it is announced on each input.
    announceErrorOnFieldset: Boolean(checkboxGroupContext || radioGroupContext),
    inputProps: {
      ...(checkboxGroupContext || radioGroupContext
        ? { "aria-invalid": formField.inputProps["aria-invalid"] }
        : {}),

      // Having both legend and description in labelledby seems to work best, ref. https://mortentollefsen.no/demo/radio-description.html
      "aria-labelledby":
        props["aria-labelledby"] ||
        cl(legendId, {
          [formField.inputDescriptionId]:
            props.description && !containsReadMore(props.description),
          [formField.errorId]:
            Boolean(checkboxGroupContext || radioGroupContext) &&
            formField.showErrorMsg,
        }),
      // We don't include errorId in labelledby/describedby on a plain
      // fieldset, because it will be included on each input inside.
    },
  };
};
