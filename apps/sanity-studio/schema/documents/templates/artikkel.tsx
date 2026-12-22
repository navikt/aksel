import { defineField, defineType } from "sanity";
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

const prefix = "monster-maler/";

export const TemplatesArtikkel = defineType({
  title: "Mønster/Maler artikkel",
  name: "templates_artikkel",
  type: "document",
  groups: SanityTabGroups,
  ...artikkelPreview("Mønster/Maler"),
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
    ...designsystemArtikkelFields(prefix, SchemaConfig.templatesKategorier),
    {
      ...designsystemStatusField(),
      options: {
        collapsible: true,
        collapsed: false,
      },
    },
    defineField({
      title: "GitHub discussions link",
      name: "gh_discussions",
      type: "url",
      group: "settings",
    }),

    designsystemContentField("riktekst_templates"),
    BaseSEOPreset,
  ],
});
