import { createContext } from "react";

export type FieldsetContextProps = {
  /**
   * Error message applied to element,
   */
  error?: React.ReactNode;
  /**
   * Overrides internal errorId
   */
  errorId?: string;
  /**
   * Changes paddings, margins and font-sizes
   */
  size?: "medium" | "small";
  /**
   * Sets fieldset and all form-children to disabled
   */
  disabled?: boolean;
  /**
   * Read only-state
   */
  readOnly?: boolean;
  /**
   * The id of the error this fieldset itself announces (via
   * `aria-labelledby`). Child inputs must not repeat this id in their
   * `aria-describedby`. Set by CheckboxGroup/RadioGroup when they show
   * their own error; a group that only inherits an error from a parent
   * fieldset leaves this unset, so the inherited error stays on the
   * inputs. See #5540.
   */
  announcedErrorId?: string;
};

export const FieldsetContext = createContext<FieldsetContextProps | null>(null);
