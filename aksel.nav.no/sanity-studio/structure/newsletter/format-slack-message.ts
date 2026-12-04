import { format } from "date-fns/format";
import { nb } from "date-fns/locale/nb";
import { resolveUrl } from "../resolve-production-url";
import type {
  NewsletterArticleT,
  NewsletterChangelogT,
  NewsletterEntriesT,
} from "./newsletter-query";
import { CODE_CHANGES_TITLE, NEWSLETTER_AREAS } from "./newsletter-sections";

const SUMMARY_MAX_LENGTH = 150;

// Assume that a sentence ends with . ! or ? followed by a space or the end of the text
const SENTENCES_WITHIN_LIMIT = new RegExp(
  `^.{0,${SUMMARY_MAX_LENGTH - 1}}[.!?](?= |$)`,
);
const FIRST_SENTENCE = /^.+?[.!?](?= |$)/;

// Keep as many sentences as we can fit within the limit, and always the first one
const shorten = (text: string) => {
  const singleLine = text.replace(/\s+/g, " ").trim();
  if (singleLine.length <= SUMMARY_MAX_LENGTH) {
    return singleLine;
  }
  return (
    singleLine.match(SENTENCES_WITHIN_LIMIT)?.[0] ??
    singleLine.match(FIRST_SENTENCE)?.[0] ??
    singleLine
  );
};

const formatItem = (entry: NewsletterArticleT) => {
  const title = entry.heading?.trim() || "";
  const url = resolveUrl(entry, "https://aksel.nav.no");
  const titleLine = url ? `**[${title}](${url})**` : `**${title}**`;

  const summary = entry.summary?.trim();
  return summary ? `${titleLine}\n${shorten(summary)}` : titleLine;
};

const formatItems = (entries: NewsletterArticleT[]) =>
  entries.map(formatItem).join("\n\n");

const formatChanges = (changes: NewsletterChangelogT[]) =>
  changes.length === 1
    ? `✏️ Oppdatert: ${formatItem(changes[0])}`
    : `**✏️ Oppdatert**\n\n${formatItems(changes)}`;

// headings are formed like "Versjon 8.22.0"
const toVersion = (heading: string | null | undefined) =>
  heading?.match(/\d+\.\d+\.\d+/)?.[0];

// releases are sorted by date, so the first one is the oldest
const formatCodeChanges = (
  releases: NewsletterChangelogT[],
  previousCodeVersion: string | null,
) => {
  const firstVersion = toVersion(releases.at(0)?.heading);
  const latestVersion = toVersion(releases.at(-1)?.heading);
  if (!firstVersion || !latestVersion) {
    return formatItems(releases);
  }
  const previousVersion = toVersion(previousCodeVersion);
  const text = previousVersion
    ? `Oppdatert fra versjon ${previousVersion} til ${latestVersion}`
    : `Ny versjon: ${latestVersion}`;

  // use the semver search on the changelog page, which shows only code releases in the range
  const url = new URL("https://aksel.nav.no/grunnleggende/endringslogg");
  url.searchParams.set("semver", "true");
  url.searchParams.set("fritekst", `>=${firstVersion} <=${latestVersion}`);

  return `[${text}](${url})`;
};

const formatDate = (date: Date) => format(date, "d. MMMM yyyy", { locale: nb });

/**
 * Formats the entries as editable markdown, with `#` headings and `**[title](url)**` links followed by a summary.
 * Posted as is through the Slack API (`markdown_text`), and converted with `toSlackHtml` when copying.
 */
export const formatSlackMessage = (
  { articles, changelog, previousCodeVersion }: NewsletterEntriesT,
  { from, to }: { from: Date; to: Date },
) => {
  const areaSections = NEWSLETTER_AREAS.map(
    ({ title, articleTypes, isChange }) => {
      const newArticles = articles.filter((article) =>
        articleTypes.includes(article._type),
      );
      const changes = isChange ? changelog.filter(isChange) : [];
      if (newArticles.length === 0 && changes.length === 0) {
        return null;
      }
      return [
        `## ${title}`,
        ...(newArticles.length > 0 ? [formatItems(newArticles)] : []),
        ...(changes.length > 0 ? [formatChanges(changes)] : []),
      ].join("\n\n");
    },
  ).filter((section): section is string => section !== null);

  const codeReleases = changelog.filter(
    (entry) => entry.endringstype === "kode",
  );
  const sections =
    codeReleases.length > 0
      ? [
          ...areaSections,
          `## ${CODE_CHANGES_TITLE}\n\n${formatCodeChanges(codeReleases, previousCodeVersion)}`,
        ]
      : areaSections;

  const header = `# 📰 Nytt fra Aksel\n📅 ${formatDate(from)}–${formatDate(to)}`;

  if (sections.length === 0) {
    return `${header}\n\nIngen nye publiseringer denne perioden.`;
  }

  return [header, ...sections.map((section) => `---\n\n${section}`)].join(
    "\n\n",
  );
};

/**
 * [title](https://url). Title can't contain "]" or line breaks, url can't contain ")" or spaces.
 * Groups: $1 = title, $2 = url.
 */
const MARKDOWN_LINK = /\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g;

/**
 * Converts the text from `formatSlackMessage` to HTML.
 * Slack's message composer keeps links and bold text from pasted HTML, but not from pasted markdown.
 * It has no headings, so headings become bold.
 */
export const toSlackHtml = (text: string) =>
  text
    /* Escape first, so the HTML tags added below are the only markup */
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replace(MARKDOWN_LINK, '<a href="$2">$1</a>')
    .replace(/^#{1,6} (.+)$/gm, "<b>$1</b>")
    .replace(/^---$/gm, "──────────")
    .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
    .replace(/^- /gm, "• ")
    .replaceAll("\n", "<br>");
