import React from "react";
import { Listbox } from "../../../utils/components/Listbox/root/ListboxRoot";
import { useI18n } from "../../../utils/i18n/i18n.hooks";
import { Search } from "../../search";
import { useComboboxPopupContext } from "../popup/ComboboxPopup";
import { useComboboxRootContext } from "../root/ComboboxRoot";

type ComboboxFilterProps = Pick<
  React.ComponentProps<typeof Search>,
  "value" | "onChange"
>;

export const ComboboxFilter = (props: ComboboxFilterProps) => {
  const translate = useI18n("Combobox");
  const { size } = useComboboxRootContext();
  const {
    filterString,
    setFilterString,
    virtuallyFocusedOptionValue,
    setVirtuallyFocusedOptionValue,
  } = useComboboxPopupContext();

  return (
    <div className="aksel-combo-box__filter">
      <Listbox.InputSlot virtuallyFocusedOptionId={virtuallyFocusedOptionValue}>
        <Search
          value={filterString}
          onChange={setFilterString}
          size={size}
          {...props}
          label={translate("filter")}
          hideLabel
          variant="simple"
          clearButton={false}
          onKeyUp={(event) => {
            if (["ArrowUp", "ArrowDown"].includes(event.key)) {
              event.preventDefault(); // Prevents navigation with screen reader
            }
          }}
          onKeyDown={(event) => {
            if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
              setVirtuallyFocusedOptionValue(""); // Assume you want to edit the input, so remove virtual focus
            }
            if (event.key === "Enter") {
              event.preventDefault(); // Prevent form submission
            }
          }}
          aria-autocomplete="list"
          aria-expanded="true"
          inputMode="text"
        />
      </Listbox.InputSlot>
    </div>
  );
};
