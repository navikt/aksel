async function clipboardCopy(
  text: string,
  clipboardItem?: () => ClipboardItem,
  signal?: AbortSignal,
): Promise<boolean> {
  if (clipboardItem && (await copyItem(clipboardItem))) {
    return true;
  }

  /* Skip the fallback if a newer copy has started, so it doesn't overwrite the newer copy's content */
  if (signal?.aborted) {
    return false;
  }
  const copied = await copyPlainText(text);
  return copied || (!signal?.aborted && promptCopy(text));
}

/* The item is created inside tryCopy, so a missing ClipboardItem or a throwing callback falls back to plain text */
const copyItem = (clipboardItem: () => ClipboardItem) =>
  tryCopy(() => navigator.clipboard.write([clipboardItem()]));

const copyPlainText = (text: string) =>
  tryCopy(() => navigator.clipboard.writeText(text));

/* Fallback for browsers that do not support the Clipboard API. */
function promptCopy(text: string): boolean {
  const copyKey = /mac os x/i.test(navigator.userAgent) ? "⌘" : "Ctrl";
  const message = `Kopier til utklippstavle: ${copyKey}+C, Enter`;
  window.prompt(message, text);
  return false;
}

async function tryCopy(copy: () => Promise<void>): Promise<boolean> {
  try {
    await copy();
    return true;
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Unable to copy using Clipboard API", err);
    }
    return false;
  }
}

export { clipboardCopy };
