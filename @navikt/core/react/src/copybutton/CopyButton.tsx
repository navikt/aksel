import React, {
  type ButtonHTMLAttributes,
  forwardRef,
  useRef,
  useState,
} from "react";
import { CheckmarkIcon, FilesIcon } from "@navikt/aksel-icons";
import type { AkselStatusColorRole } from "@navikt/ds-tokens/types";
import { Button, type ButtonProps } from "../button";
import type { AkselColor } from "../types/theme";
import { cl, clipboardCopy, composeEventHandlers } from "../utils/helpers";
import { useTimeout } from "../utils/hooks";
import { useI18n } from "../utils/i18n/i18n.hooks";

interface CopyButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    Pick<ButtonProps, "iconPosition" | "size"> {
  /**
   * @deprecated Use `data-color` attribute instead.
   */
  variant?: "action" | "neutral";
  /**
   * Overrides color.
   *
   * We recommend only using `accent` and `neutral`. We have disallowed status-colors.
   * @default "neutral"
   * @see 🏷️ {@link AkselColor}
   * @see [📝 Documentation](https://aksel.nav.no/grunnleggende/styling/farger-tokens)
   */
  "data-color"?: Exclude<AkselColor, AkselStatusColorRole>;
  /**
   * Text to copy to clipboard.
   */
  copyText: string;
  /**
   * Creates a `ClipboardItem` to copy instead of `copyText`, that could be rich text (`text/html`), an image (`image/png`), or prepared content.
   * The objects are created on click, and fall back to copying `copyText` if the browser can't write the item.
   *
   * - Include `text/plain`, so the content can be pasted where rich content isn't supported.
   * - Only one item is copied. Add several formats to the same item instead.
   * - Don't make the function `async`. Some browsers (e.g. Safari) only allow copying during the click.
   *   For content that loads on click, pass a promise as the value instead (see the second example).
   * - Images must be `image/png`. Convert other formats (e.g. JPEG, SVG) by drawing them on a canvas.
   * - Sanitize untrusted HTML before passing it forward.
   * @see [📝 ClipboardItem](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem)
   * @example
   * clipboardItem={() =>
   *   new ClipboardItem({
   *     "text/plain": "Aksel: https://aksel.nav.no",
   *     "text/html": '<a href="https://aksel.nav.no">Aksel</a>',
   *   })
   * }
   * @example
   * clipboardItem={() =>
   *   new ClipboardItem({
   *     "text/plain": "Diagram",
   *     "image/png": fetch("/diagram.png").then((res) => res.blob()),
   *   })
   * }
   */
  clipboardItem?: () => ClipboardItem;
  /**
   *  Optional text in button.
   */
  text?: string;
  /**
   * Text shown when button is clicked.
   * Will be used as accessible label (title) if `text`-prop is not set.
   * @default "Kopiert!"
   */
  activeText?: string;
  /**
   * Callback that is called when internal copy-state changes.
   *
   * @param state `true` when copy-state is activated, `false` when copy-state is deactivated.
   */
  onActiveChange?: (state: boolean) => void;
  /**
   * Icon shown when button is not clicked.
   * @default <FilesIcon />
   */
  icon?: React.ReactNode;
  /**
   * Icon shown when active.
   * @default <CheckmarkIcon />
   */
  activeIcon?: React.ReactNode;
  /**
   * Timeout duration in milliseconds.
   * @default 2000
   */
  activeDuration?: number;
  /**
   * Accessible label for icon (ignored if text is set).
   * @default "Kopier"
   */
  title?: string;
}

/**
 * A button component that copies text to the clipboard when clicked.
 *
 * @see [📝 Documentation](https://aksel.nav.no/komponenter/core/copybutton)
 * @see 🏷️ {@link CopyButtonProps}
 *
 * @example
 * ```jsx
      <CopyButton copyText="3.14" />
 * ```
 */
const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      className,
      copyText,
      clipboardItem,
      text,
      activeText,
      variant,
      "data-color": dataColor = "neutral",
      onActiveChange,
      icon,
      activeIcon,
      activeDuration = 2000,
      title,
      iconPosition = "left",
      onClick,
      size = "medium",
      ...rest
    },
    ref,
  ) => {
    const [active, setActive] = useState(false);
    const translate = useI18n("CopyButton");
    const timeout = useTimeout();
    const copying = useRef(false);

    const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
      // ignore clicks while a copy is in progress
      if (copying.current) {
        return;
      }
      const button = event.currentTarget;

      copying.current = true;
      const copied = await clipboardCopy(copyText, clipboardItem);
      copying.current = false;

      // only confirm a successful copy while the button is visible
      if (!copied || !button.isConnected) {
        return;
      }

      setActive(true);
      onActiveChange?.(true);

      timeout.start(activeDuration, () => {
        setActive(false);
        onActiveChange?.(false);
      });
    };

    const activeString = activeText || translate("activeText");

    return (
      <Button
        ref={ref}
        type="button"
        className={cl("aksel-copybutton", className)}
        {...rest}
        variant="tertiary"
        data-color={variantToDataColor(variant) ?? dataColor}
        onClick={composeEventHandlers(onClick, handleClick)}
        iconPosition={iconPosition}
        icon={
          active
            ? (activeIcon ?? (
                <CheckmarkIcon aria-hidden className="aksel-copybutton__icon" />
              ))
            : (icon ?? (
                <FilesIcon aria-hidden className="aksel-copybutton__icon" />
              ))
        }
        title={getTitle(
          active,
          activeString,
          title || translate("title"),
          text,
          icon,
          activeIcon,
        )}
        data-active={active}
        size={size}
      >
        {text ? (active ? activeString : text) : null}
      </Button>
    );
  },
);

function getTitle(
  active: boolean,
  activeString: string,
  title: string,
  text: CopyButtonProps["text"],
  icon: CopyButtonProps["icon"],
  activeIcon: CopyButtonProps["activeIcon"],
) {
  if (text) {
    return undefined;
  }
  const currentIcon = active ? activeIcon : icon;
  if (
    currentIcon &&
    React.isValidElement<{ title?: string }>(currentIcon) &&
    currentIcon.props.title
  ) {
    return currentIcon.props.title;
  }
  // If title is not found on provided icon, we assume it doesn't have an accessible label.
  return active ? activeString : title;
}

function variantToDataColor(
  variant: CopyButtonProps["variant"],
): Exclude<AkselColor, AkselStatusColorRole> | undefined {
  if (variant === "action") {
    return "accent";
  }
  if (variant === "neutral") {
    return "neutral";
  }
  return undefined;
}

export { CopyButton };
export type { CopyButtonProps };
