import { definePlugin } from "sanity";
import { SchemaConfig } from "../../schema/schema.config";
import { setLastVerified } from "./actions/lastVerified";

const publicationFlow = definePlugin(() => ({
  name: "publication-flow",
  document: {
    actions: (originalActions, { schemaType }) => {
      if (
        !SchemaConfig.verifiedArticleDocuments.some(
          (type) => type === schemaType,
        )
      ) {
        return originalActions;
      }

      return originalActions.map((action) =>
        action.action === "publish" ? setLastVerified(action) : action,
      );
    },
  },
}));

export { publicationFlow };
