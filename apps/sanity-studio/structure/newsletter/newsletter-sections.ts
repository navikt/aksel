import type { NewsletterChangelogT } from "./newsletter-query";

type NewsletterAreaT = {
  title: string;
  articleTypes: string[];
  isChange?: (entry: NewsletterChangelogT) => boolean;
};

// sequence matters
const NEWSLETTER_AREAS: NewsletterAreaT[] = [
  { title: "📣 Produktbloggen", articleTypes: ["aksel_blogg"] },
  {
    title: "💡 God praksis",
    articleTypes: ["aksel_artikkel"],
    isChange: (entry) => entry._type === "gp_endringslogg_artikkel",
  },
  {
    title: "🧩 Designsystemet",
    articleTypes: ["komponent_artikkel", "ds_artikkel", "templates_artikkel"],
    isChange: (entry) =>
      entry.endringstype === "design" || entry.endringstype === "dokumentasjon",
  },
];

const CODE_CHANGES_TITLE = "📝 Endringslogg fra designsystemet – kode";

export { CODE_CHANGES_TITLE, NEWSLETTER_AREAS };
export type { NewsletterAreaT };
