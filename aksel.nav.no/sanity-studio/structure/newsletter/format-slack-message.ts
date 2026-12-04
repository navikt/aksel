import { format } from "date-fns/format";
import { getISOWeek } from "date-fns/getISOWeek";
import { isSameISOWeek } from "date-fns/isSameISOWeek";
import { resolveUrl } from "../resolve-production-url";
import type {
  NewsletterArticleT,
  NewsletterChangelogT,
  NewsletterEntriesT,
} from "./newsletter-query";
import { ARTICLE_SECTIONS, CHANGELOG_SECTIONS } from "./newsletter-sections";

const SUMMARY_MAX_LENGTH = 200;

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

const formatLine = (entry: NewsletterArticleT) => {
  const title = entry.heading?.trim() || "";
  const url = resolveUrl(entry, "https://aksel.nav.no");

  const link = url ? `[${title}](${url})` : title;

  const summary = entry.summary?.trim();
  return summary ? `- ${link}: ${shorten(summary)}` : `- ${link}`;
};

// headings are formed like "Versjon 8.22.0"
const toVersion = (heading: string | null | undefined) =>
  heading?.match(/\d+\.\d+\.\d+/)?.[0];

// releases are sorted by date, so the first one is the oldest
const formatCodeLines = (
  releases: NewsletterChangelogT[],
  previousCodeVersion: string | null,
) => {
  const firstVersion = toVersion(releases.at(0)?.heading);
  const latestVersion = toVersion(releases.at(-1)?.heading);
  if (!firstVersion || !latestVersion) {
    return releases.map(formatLine);
  }
  const previousVersion = toVersion(previousCodeVersion);
  const text = previousVersion
    ? `Oppdatert fra versjon ${previousVersion} til ${latestVersion}`
    : `Ny versjon: ${latestVersion}`;

  // use the semver search on the changelog page, which shows only code releases in the range
  const url = new URL("https://aksel.nav.no/grunnleggende/endringslogg");
  url.searchParams.set("semver", "true");
  url.searchParams.set("fritekst", `>=${firstVersion} <=${latestVersion}`);

  return [`- [${text}](${url})`];
};

const formatSection = (heading: string, lines: string[]) =>
  lines.length > 0 ? [heading, ...lines].join("\n") : null;

/**
 * Formats the entries as editable markdown, with `#` headings, `- ` lists and `[title](url)` links.
 * Posted as is through the Slack API (`markdown_text`), and converted with `toSlackHtml` when copying.
 */
export const formatSlackMessage = (
  { articles, changelog, previousCodeVersion }: NewsletterEntriesT,
  { from, to }: { from: Date; to: Date },
) => {
  const articleSections = ARTICLE_SECTIONS.map(({ title, types }) =>
    formatSection(
      `## ${title}`,
      articles
        .filter((article) => types.includes(article._type))
        .map(formatLine),
    ),
  ).filter((section): section is string => section !== null);

  const changelogSections = CHANGELOG_SECTIONS.map(
    ({ title, matches, asVersionRange }) => {
      const entries = changelog.filter(matches);
      return formatSection(
        `### ${title}`,
        asVersionRange
          ? formatCodeLines(entries, previousCodeVersion)
          : entries.map(formatLine),
      );
    },
  ).filter((section): section is string => section !== null);

  const sections = [
    ...articleSections,
    ...(changelogSections.length > 0
      ? ["## 📝 Endringslogg", ...changelogSections] // heading for the changelog section
      : []),
  ];

  const period = isSameISOWeek(from, to)
    ? `uke ${getISOWeek(from)}` // uketall
    : `${format(from, "dd.MM.yyyy")}–${format(to, "dd.MM.yyyy")}`;

  if (sections.length === 0) {
    return `# 📰 Nytt fra Aksel (${period})\n\nIngen nye publiseringer denne perioden.`;
  }

  return [`# 📰 Nytt fra Aksel (${period})`, ...sections].join("\n\n");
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
    .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
    .replace(/^- /gm, "• ")
    .replaceAll("\n", "<br>");
