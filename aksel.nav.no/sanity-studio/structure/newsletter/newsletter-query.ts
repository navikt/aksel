import { SchemaConfig } from "../../schema/schema.config";

/**
 * Content published between $from and $to (both inclusive):
 * - articles: first published in the period (`publishedAt`, set by the first-publish function)
 * - changelog: design system and god praksis changelog entries dated in the period (`endringsdato`, set manually)
 *
 * `summary` is the ingress for articles (not all article types have one) and the first paragraph for changelog entries.
 * Code changelog entries have no summary, since their content is in English and the newsletter is in Norwegian.
 */
export const NEWSLETTER_ENTRIES_QUERY = `{
  "articles": *[_type in $articleTypes && publishedAt >= $from && publishedAt <= $to] | order(publishedAt asc) {
    _id, _type, heading, slug, "summary": ingress, "date": publishedAt
  },
  "changelog": *[_type in ["ds_endringslogg_artikkel", "gp_endringslogg_artikkel"] && endringsdato >= $from && endringsdato <= $to] | order(endringsdato asc) {
    _id, _type, heading, slug, endringstype, "date": endringsdato,
    endringstype != "kode" => { "summary": pt::text(content[_type == "block"][0]) }
  }
}`;

export const newsletterQueryParams = (from: Date, to: Date) => ({
  articleTypes: [...SchemaConfig.allArticleDocuments],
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
};
