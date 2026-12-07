async function clipboardCopy(text: string, html?: string): Promise<boolean> {
  const copied =
    (html && (await copyRichText(text, html))) || (await copyPlainText(text));

  return copied || promptCopy(text);
}

const copyRichText = (text: string, html: string) =>
  tryCopy(() =>
    navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]),
  );

const copyPlainText = (text: string) =>
  tryCopy(() => navigator.clipboard.writeText(text));

/* Fallback for browsers that do not support the Clipboard API. */
function promptCopy(text: string): boolean {
  const copyKey = /mac os x/i.test(navigator.userAgent) ? "⌘" : "Ctrl";
  const message = `Kopier til utklippstavle: ${copyKey}+C, Enter`;
  return window.prompt(message, text) !== null;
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
