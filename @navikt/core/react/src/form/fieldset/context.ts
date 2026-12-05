import { createContext } from "react";

export type FieldsetContextProps = {
  /**
   * Error message applied to element,
   */
  error?: React.ReactNode;
  /**
   * Overrides internal errorId
   */
  errorId: string;
  /**
   * Changes paddings, margins and font-sizes
   */
  size: "medium" | "small";
  /**
   * Sets fieldset and all form-children to disabled
   */
  disabled: boolean;
  /**
   * Read only-state
   */
  readOnly?: boolean;
  /**
   * When true, the fieldset's error is announced once on the fieldset
   * itself (via aria-labelledby), so inputs inside must not repeat it in
   * their aria-describedby. Used by CheckboxGroup/RadioGroup. A plain
   * Fieldset leaves this unset, and the error is announced on each input.
   */
  announceErrorOnFieldset?: boolean;
};

export const FieldsetContext = createContext<FieldsetContextProps | null>(null);
