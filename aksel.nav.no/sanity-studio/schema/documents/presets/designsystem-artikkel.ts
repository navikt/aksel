import { defineField } from "sanity";
import { hiddenFields } from "./hidden-fields";
import { oppdateringsvarsel } from "./oppdateringsvarsel";
import { kategoriSlug } from "./slug";
import { titleField } from "./title-field";

function designsystemArtikkelFields(
  prefix: string,
  categories: readonly { title: string; value: string }[],
) {
  return [
    oppdateringsvarsel,
    ...hiddenFields,
    titleField,
    defineField({
      title: "Kategori",
      name: "kategori",
      type: "string",
      validation: (Rule) => Rule.required(),
      options: {
        list: [...categories, { title: "Frittstående", value: "standalone" }],
        layout: "radio",
      },
    }),
    defineField({
      title: "Sidebar index",
      description:
        "Overstyrer sortering av artikler i sidebar. Hvis feltet er tomt, sorteres den alfabetisk.",
      name: "sidebarindex",
      type: "number",
      group: "settings",
    }),
    kategoriSlug(prefix),
    defineField({
      title: "Forvalter",
      name: "contact",
      type: "reference",
      to: [{ type: "editorial_staff" }],
      validation: (Rule) => Rule.required(),
    }),
  ];
}

function designsystemContentField(
  type: "riktekst_komponent" | "riktekst_grunnleggende" | "riktekst_templates",
) {
  return defineField({
    title: "Innhold",
    description:
      "Innholdet i artikkelen er riktekst. Tips: klikk på ikon i høyre hjørne for å skrive i fullskjerm.",
    name: "content",
    type,
    group: "innhold",
  });
}

function designsystemStatusField() {
  return defineField({
    title: "Metadata",
    name: "status",
    group: "innhold",
    type: "object",
    fields: [
      {
        title: "Status",
        name: "tag",
        type: "string",
        initialValue: "new",
        options: {
          list: [
            { title: "Beta", value: "beta" },
            { title: "New", value: "new" },
            { title: "Stable", value: "ready" },
            { title: "Legacy", value: "deprecated" },
          ],
          layout: "radio",
        },
      },
      {
        name: "bilde",
        title: "Thumbnail",
        type: "image",
      },
    ],
  });
}

export {
  designsystemArtikkelFields,
  designsystemContentField,
  designsystemStatusField,
};
