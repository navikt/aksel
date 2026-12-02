import React, { forwardRef } from "react";
import { Dialog } from "../../dialog";
import { BodyShort, ErrorMessage } from "../../typography";
import { cl } from "../../utils/helpers";
import { useControllableState } from "../../utils/hooks";
import { type FormFieldProps, useFormField } from "../useFormField";
import { ComboboxField } from "./field/ComboboxField";
import { ComboboxFilter } from "./filter/ComboboxFilter";
import { ComboboxLabel } from "./label/ComboboxLabel";
import { ComboboxList } from "./list/ComboboxList";
import { ComboboxOverlay } from "./overlay/ComboboxOverlay";
import { ComboboxPopup } from "./popup/ComboboxPopup";
import type {
  ComboboxGroupData,
  ComboboxOptionData,
  ComboboxRootProps,
} from "./root/ComboboxRoot";
import { ComboboxRoot } from "./root/ComboboxRoot";
import { ComboboxTrigger } from "./trigger/ComboboxTrigger";

interface ComboboxProps<
  T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
>
  extends
    Omit<ComboboxRootProps<T[number]>, "children" | "options">,
    Omit<FormFieldProps, "size"> {
  /**
   * Can be either an array of options ({@link ComboboxOptionData})
   * or an array of groups ({@link ComboboxGroupData}) containing options.
   */
  options: T;
  /**
   * Label
   */
  label: string;
  /**
   * Hides the label and description visually while keeping them available to screen readers.
   */
  hideLabel?: boolean;
  /**
   * Field name. When provided, the field value will be included in form submissions.
   */
  name?: string;
  /**
   * Maximum width of the trigger (the element that shows the currently selected value).
   *
   * **NB: Use a unit that scales with the font size, such as rem or em.**
   */
  controlMaxWidth?: string;
}

const Combobox = forwardRef(
  <T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[]>(
    {
      label,
      hideLabel,
      name,
      controlMaxWidth,
      size: sizeProp,
      error,
      errorId: errorIdProp,
      disabled: disabledProp,
      description,
      id,
      readOnly: readOnlyProp,
      multiple,
      ...rest
    }: ComboboxProps<T>,
    ref: React.ForwardedRef<HTMLButtonElement>,
  ) => {
    const {
      inputProps,
      errorId,
      showErrorMsg,
      hasError,
      size,
      inputDescriptionId,
      readOnly,
    } = useFormField(
      {
        description,
        disabled: disabledProp,
        error,
        errorId: errorIdProp,
        id,
        readOnly: readOnlyProp,
        size: sizeProp,
      },
      "combobox",
    );

    return (
      <ComboboxRoot
        size={size}
        disabled={inputProps.disabled}
        multiple={multiple}
        {...rest}
      >
        <ComboboxLabel
          htmlFor={inputProps.id}
          hide={hideLabel}
          readOnly={readOnly}
        >
          {label}
        </ComboboxLabel>
        {!!description && (
          <BodyShort
            className={cl(
              "aksel-form-field__description aksel-combo-box__description",
              { "aksel-sr-only": hideLabel },
            )}
            id={inputDescriptionId}
            size={size}
            as="div"
          >
            {description}
          </BodyShort>
        )}
        <ComboboxTrigger readOnly={readOnly} {...inputProps}>
          <ComboboxField
            ref={ref}
            hasError={hasError}
            containerStyle={
              controlMaxWidth ? { maxWidth: controlMaxWidth } : undefined
            }
          />
        </ComboboxTrigger>
        <div
          className="aksel-form-field__error aksel-combo-box__error"
          id={errorId}
          aria-relevant="additions removals"
          aria-live="polite"
        >
          {showErrorMsg && (
            <ErrorMessage size={size} showIcon>
              {error}
            </ErrorMessage>
          )}
        </div>

        {name &&
          rest.value.map((val) => (
            <input
              key={val}
              type="hidden"
              name={name}
              value={val}
              disabled={inputProps.disabled}
            />
          ))}

        <ComboboxOverlay
          mobileHeader={
            <Dialog.Header>
              <Dialog.Title>{label}</Dialog.Title>
              {!!description && (
                <Dialog.Description>{description}</Dialog.Description>
              )}
            </Dialog.Header>
          }
        >
          <ComboboxPopup>
            <ComboboxFilter />
            <ComboboxList />
          </ComboboxPopup>
        </ComboboxOverlay>
      </ComboboxRoot>
    );
  },
) as <T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[]>(
  props: ComboboxProps<T> & React.RefAttributes<HTMLButtonElement>,
) => React.ReactElement;

// ----------- ComboboxSingle ----------- //

interface ComboboxSingleProps<
  T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
> extends Omit<ComboboxProps<T>, "multiple" | "value" | "onToggleOption"> {
  // TODO: Vurder å eksponere onToggleOption
  /**
   * Called when selected option changes.
   */
  onChange?: (
    newValue: NonNullable<ComboboxProps<T>["value"]>[number] | null,
  ) => void;
  /**
   * Value of the selected option.
   */
  value?: NonNullable<ComboboxProps<T>["value"]>[number] | null;
  /**
   * Initial value when uncontrolled.
   */
  defaultValue?: NonNullable<ComboboxProps<T>["value"]>[number];
}

/**
 * Component for selecting a value from a list of options that can be filtered.
 *
 * **WARNING: This component is in active development and may receive breaking changes outside major releases!**
 *
 * @see [📝 Documentation](https://aksel.nav.no/komponenter/core/combobox-single)
 * @see 🏷️ {@link ComboboxSingleProps}
 *
 * @example
 * ```jsx
 * <ComboboxSingle
 *   label="Select country"
 *   name="country"
 *   options={countries}
 *   controlMaxWidth="12rem"
 * />
 * ```
 */
const ComboboxSingle = forwardRef(
  <T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[]>(
    { onChange, value, defaultValue, ...rest }: ComboboxSingleProps<T>,
    ref: React.ForwardedRef<HTMLButtonElement>,
  ) => {
    const [localValue, setLocalValue] = useControllableState({
      defaultValue,
      value,
      onChange,
    });

    const onToggleOption: ComboboxProps<T>["onToggleOption"] = (
      option,
      isSelected,
    ) => {
      if (!rest.readOnly) {
        setLocalValue(isSelected ? option.value : null);
      }
    };

    return (
      <Combobox
        {...rest}
        ref={ref}
        value={localValue ? [localValue] : []}
        defaultValue={defaultValue ? [defaultValue] : []}
        multiple={false}
        onToggleOption={onToggleOption}
      />
    );
  },
) as <T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[]>(
  props: ComboboxSingleProps<T> & React.RefAttributes<HTMLButtonElement>,
) => React.ReactElement;

// oxlint-disable-next-line typescript/no-namespace
export namespace ComboboxSingle {
  export type Props<
    T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
  > = ComboboxSingleProps<T>;
}

// ----------- ComboboxMulti ----------- //

interface ComboboxMultiProps<
  T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
>
  extends
    Omit<ComboboxProps<T>, "multiple" | "value" | "onToggleOption">,
    Partial<Pick<ComboboxProps<T>, "onToggleOption">> {
  /**
   * Called when selected options change.
   */
  onChange?: (newValue: ComboboxProps<T>["value"]) => void;
  /**
   * Value of the selected options.
   */
  value?: ComboboxProps<T>["value"];
  /**
   * Initial value when uncontrolled.
   */
  defaultValue?: ComboboxProps<T>["value"];
}

function ComboboxMulti<
  T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
>({
  onChange,
  value,
  defaultValue,
  onToggleOption,
  ...rest
}: ComboboxMultiProps<T>) {
  const [localValue, setLocalValue] = useControllableState({
    defaultValue: defaultValue || [],
    value,
    onChange,
  });

  const localOnToggleOption: ComboboxProps<T>["onToggleOption"] = (
    option,
    isSelected,
  ) => {
    if (rest.readOnly) {
      return;
    }
    onToggleOption?.(option, isSelected);
    setLocalValue((prevSelectedOptions) =>
      isSelected
        ? [...prevSelectedOptions, option.value]
        : prevSelectedOptions.filter((optVal) => optVal !== option.value),
    );
  };

  return (
    <Combobox
      {...rest}
      value={localValue}
      defaultValue={defaultValue}
      multiple
      onToggleOption={localOnToggleOption}
    />
  );
}

// oxlint-disable-next-line typescript/no-namespace
export namespace ComboboxMulti {
  export type Props<
    T extends ComboboxOptionData[] | ComboboxGroupData<ComboboxOptionData>[],
  > = ComboboxMultiProps<T>;
}

export { ComboboxSingle, ComboboxMulti };
