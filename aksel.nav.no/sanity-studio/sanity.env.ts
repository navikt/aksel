const SANITY_PROJECT_ID = "hnbe3yhs";
const SANITY_API_VERSION = "2025-08-10";
const SANITY_DATASET =
  process.env.SANITY_DATASET === "development" ? "development" : "production";
const SANITY_DEVELOPMENT_PREVIEW_URL = "https://aksel.ansatt.dev.nav.no";

const DEFAULT_OUTDATED_THRESHOLD = 365;

export {
  SANITY_API_VERSION,
  SANITY_DATASET,
  SANITY_DEVELOPMENT_PREVIEW_URL,
  SANITY_PROJECT_ID,
  DEFAULT_OUTDATED_THRESHOLD,
};
