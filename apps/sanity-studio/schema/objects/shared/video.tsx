import { groq } from "next-sanity";
import {
  type FileValue,
  type ValidationContext,
  defineField,
  defineType,
} from "sanity";
import { VideoplayerIcon } from "@navikt/aksel-icons";
import { SANITY_API_VERSION } from "../../../sanity.env";

const query = groq`*[_id == $id][0]{size}`;

const validateFileSize = (
  maxSizeInMb: number,
  ctx: ValidationContext,
  file?: FileValue,
) => {
  if (!file?.asset?._ref) {
    return true;
  }

  return ctx
    .getClient({ apiVersion: SANITY_API_VERSION })
    .fetch(query, { id: file.asset._ref })
    .then((res) =>
      res.size > 1024 * 1024 * maxSizeInMb
        ? `Maks filstørrelse er ${maxSizeInMb} MB`
        : true,
    );
};

export const Video = defineType({
  name: "video",
  title: "Video",
  type: "object",
  icon: () => <VideoplayerIcon aria-hidden />,
  fields: [
    defineField({
      name: "webm",
      title: "Video i WebM-format",
      description: `Vi bruker WebM fordi det har bedre komprimering enn f.eks. MP4.
        For å konvertere kan du f.eks. bruke Handbrake (https://handbrake.fr/).
        OBS: Ikke legg inn store/lange videoer! Da er det bedre å lenke til en ekstern kilde.`,
      type: "file",
      options: {
        accept: "video/webm",
      },
      validation: (Rule) =>
        Rule.required().custom((file, ctx) => validateFileSize(30, ctx, file)),
    }),
    defineField({
      name: "fallback",
      title: "Video i MP4-format (fallback)",
      description: "For eldre nettlesere som ikke støtter WebM",
      type: "file",
      options: {
        accept: "video/mp4",
      },
      validation: (Rule) =>
        Rule.custom((file, ctx) => validateFileSize(60, ctx, file)),
    }),
    defineField({
      name: "track",
      title: "Undertekster (VTT)",
      type: "file",
      options: {
        accept: ".vtt",
      },
    }),
    defineField({
      name: "alt",
      title: "Alt-tekst for skjermlesere",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "caption",
      title: "Videotekst",
      description: "Kort beskrivelse som vises rett under videoen",
      type: "string",
    }),
    defineField({
      name: "transkripsjon",
      title: "Transkripsjon",
      description:
        "Hvis videoen inneholder lyd, anbelfaler vi å skrive en transkripsjon som kan leses under videoen.",
      type: "text",
    }),
    defineField({
      name: "poster",
      title: "Poster bilde (thumbnail)",
      type: "image",
      options: {
        hotspot: {
          previews: [{ title: "16:9", aspectRatio: 16 / 9 }],
        },
      },
    }),
  ],
});
