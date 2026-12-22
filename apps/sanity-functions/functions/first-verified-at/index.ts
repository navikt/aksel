import { createClient } from "@sanity/client";
import { documentEventHandler } from "@sanity/functions";
import { SANITY_API_VERSION } from "aksel-sanity-studio/env";
import { format } from "date-fns/format";

const handler = documentEventHandler<{ _id: string }>(
  async ({ context, event }) => {
    const client = createClient({
      ...context.clientOptions,
      apiVersion: SANITY_API_VERSION,
      useCdn: false,
    });
    const { data } = event;
    const { local } = context; // local is true when running locally

    try {
      const verifiedTimeStamp = format(new Date(), "yyyy-MM-dd");
      await client
        .transaction()
        .patch(data._id, (patch) => patch.setIfMissing({ updateInfo: {} }))
        .patch(data._id, (patch) =>
          patch.setIfMissing({ "updateInfo.lastVerified": verifiedTimeStamp }),
        )
        .commit({ dryRun: local });
      console.info(
        local
          ? `(LOCAL TEST MODE - Content Lake not updated) Set lastVerified timestamp for document (${data._id}): ${verifiedTimeStamp}  `
          : `Set lastVerified timestamp for document (${data._id}): ${verifiedTimeStamp}`,
      );
    } catch (error) {
      console.error("Error setting lastVerified timestamp:", error);
      throw error;
    }
  },
);

export { handler };
