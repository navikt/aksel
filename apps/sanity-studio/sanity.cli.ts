import { defineCliConfig } from "sanity/cli";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "./sanity.env";

/**
 * Used for sanity cli commands
 * CMD: cd apps/sanity-studio -> `sanity <command>` or yarn sanity <command>
 *
 * Often used commands
 * - sanity dataset list
 * - sanity users list
 * - sanity dataset export production
 */
export default defineCliConfig({
  api: {
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
  },
  typegen: {
    path: "../../aksel.nav.no/website/app/**/*.{ts,tsx,js,jsx}",
    schema: "./.sanity/sanity-schema.json",
    generates: "../../aksel.nav.no/website/app/_sanity/query-types.ts",
  },
});
