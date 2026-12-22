import { defineType } from "sanity";
import { EndringsloggReferanser } from "../../custom-components/gp/EndringsloggReferanser";
import { SchemaConfig } from "../../schema.config";
import { artikkelPreview } from "../presets/artikkel-preview";
import {
  designsystemArtikkelFields,
  designsystemContentField,
  designsystemStatusField,
} from "../presets/designsystem-artikkel";
import SanityTabGroups from "../presets/groups";
import BaseSEOPreset from "../presets/seo";

const prefix = "grunnleggende/";

export const GrunnleggendeArtikkel = defineType({
  title: "Grunnleggende artikkel",
  name: "ds_artikkel",
  type: "document",
  groups: SanityTabGroups,
  ...artikkelPreview("Grunnleggende"),
  renderMembers: (members) => {
    return [
      ...members,
      {
        key: "endringslogg",
        kind: "decoration",
        component: () => <EndringsloggReferanser source="ds" />,
      },
    ];
  },
  fields: [
    ...designsystemArtikkelFields(prefix, SchemaConfig.grunnleggendeKategorier),
    designsystemStatusField(),
    designsystemContentField("riktekst_grunnleggende"),
    BaseSEOPreset,
  ],
});
