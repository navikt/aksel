import { NEWSLETTER_AREAS } from "./newsletter-sections";

/**
 * Content published between $from and $to (both inclusive):
 * - articles: first published in the period (`publishedAt`, set by the first-publish function)
 * - changelog: design system and god praksis changelog entries dated in the period (`endringsdato`, set manually)
 * - previousCodeVersion: heading of the newest code changelog entry before the period, to show which version we updated from
 *
 * `summary` is the ingress for articles, or the intro for component articles (not all article types have one), and the first paragraph for changelog entries.
 * Code changelog entries have no summary, since they are shown as one "from version x to y" line.
 * Changelog entries about an article that is also new in the period (`artikler`) are left out, so the article isn't listed twice.
 * Code entries are always kept, since they make up the version range.
 */
export const NEWSLETTER_ENTRIES_QUERY = `{
  "articles": *[_type in $articleTypes && publishedAt >= $from && publishedAt <= $to] | order(publishedAt asc) {
    _id, _type, heading, slug, "summary": coalesce(ingress, pt::text(intro.body)), "date": publishedAt
  },
  "changelog": *[
    _type in ["ds_endringslogg_artikkel", "gp_endringslogg_artikkel"] && endringsdato >= $from && endringsdato <= $to
    && (endringstype == "kode" || !defined(artikler[_ref in *[_type in $articleTypes && publishedAt >= $from && publishedAt <= $to]._id][0]))
  ] | order(endringsdato asc) {
    _id, _type, heading, slug, endringstype, "date": endringsdato,
    endringstype != "kode" => { "summary": pt::text(content[_type == "block"][0]) }
  },
  "previousCodeVersion": *[_type == "ds_endringslogg_artikkel" && endringstype == "kode" && endringsdato < $from] | order(endringsdato desc)[0].heading
}`;

export const newsletterQueryParams = (from: Date, to: Date) => ({
  articleTypes: NEWSLETTER_AREAS.flatMap((area) => area.articleTypes),
  from: from.toISOString(),
  to: to.toISOString(),
});

export type NewsletterArticleT = {
  _id: string;
  _type: string;
  heading: string | null;
  slug: { current?: string } | null;
  summary?: string | null;
  date: string;
};

export type NewsletterChangelogT = NewsletterArticleT & {
  endringstype?: "design" | "dokumentasjon" | "kode" | null;
};

export type NewsletterEntriesT = {
  articles: NewsletterArticleT[];
  changelog: NewsletterChangelogT[];
  previousCodeVersion: string | null;
};
