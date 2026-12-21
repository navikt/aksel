import { Iframe, type IframeOptions } from "sanity-plugin-iframe-pane";
import { referencesView } from "sanity-plugin-references";
import type { DefaultDocumentNodeResolver } from "sanity/structure";
import { SANITY_DEVELOPMENT_PREVIEW_URL } from "../sanity.env";
import { SchemaConfig } from "../schema/schema.config";
import {
  resolveProductionUrlAppdir,
  resolveUrl,
} from "./resolve-production-url";

const previewSchemaTypes = [
  ...SchemaConfig.allArticleDocuments,
  ...SchemaConfig.landingsider.map((x) => x.name),
  "gp_endringslogg_artikkel",
];

export const defaultDocumentNode: DefaultDocumentNodeResolver = (
  S,
  { schemaType },
) => {
  if (previewSchemaTypes.includes(schemaType)) {
    const development = S.context.dataset === "development";

    return S.document().views([
      S.view.form(),
      S.view
        .component(Iframe)
        .options({
          url: {
            origin: development
              ? SANITY_DEVELOPMENT_PREVIEW_URL
              : "same-origin",
            preview: development
              ? (doc) => resolveUrl(doc, SANITY_DEVELOPMENT_PREVIEW_URL)
              : resolveProductionUrlAppdir,
            draftMode: "/api/draft-mode/enable",
          } satisfies IframeOptions["url"],
          reload: { button: true },
          attributes: {
            allow: "fullscreen",
          },
        })
        .title("Forhåndsvisning"),
      referencesView(S, {
        title: "Referanser",
      }),
    ]);
  }

  return S.document().views([S.view.form()]);
};
