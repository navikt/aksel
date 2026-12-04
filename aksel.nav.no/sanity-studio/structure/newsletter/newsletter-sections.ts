import type { NewsletterChangelogT } from "./newsletter-query";

type ArticleSectionT = {
  title: string;
  types: string[];
};

type ChangelogSectionT = {
  title: string;
  matches: (entry: NewsletterChangelogT) => boolean;
  asVersionRange?: boolean;
};

// sequence matters
const ARTICLE_SECTIONS: ArticleSectionT[] = [
  { title: "Nytt i God praksis", types: ["aksel_artikkel"] },
  { title: "Nytt i produktbloggen", types: ["aksel_blogg"] },
  { title: "Nytt i designsystemet", types: ["komponent_artikkel"] },
  { title: "Nytt i grunnleggende", types: ["ds_artikkel"] },
  { title: "Nye mønstre og maler", types: ["templates_artikkel"] },
  { title: "Nytt i prinsipper", types: ["aksel_prinsipp"] },
  { title: "Annet nytt", types: ["aksel_standalone"] },
];

// sequence matters
const CHANGELOG_SECTIONS: ChangelogSectionT[] = [
  {
    title: "Designsystemet – design",
    matches: (entry) => entry.endringstype === "design",
  },
  {
    title: "Designsystemet – dokumentasjon",
    matches: (entry) => entry.endringstype === "dokumentasjon",
  },
  {
    title: "Designsystemet – kode",
    matches: (entry) => entry.endringstype === "kode",
    asVersionRange: true,
  },
  {
    title: "God praksis",
    matches: (entry) => entry._type === "gp_endringslogg_artikkel",
  },
];

export { ARTICLE_SECTIONS, CHANGELOG_SECTIONS };
export type { ArticleSectionT, ChangelogSectionT };
