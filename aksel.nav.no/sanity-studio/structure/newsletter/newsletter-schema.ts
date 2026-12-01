import { z } from "zod";

export const NEWSLETTER_SECRET_SOURCE = "aksel-newsletter";

/* Shared by NewsletterSlackView and the website route (api/newsletter/slack) */
export const newsletterPayloadSchema = z.object({
  text: z
    .string()
    .trim()
    .min(15, "Meldingen er for kort.")
    .max(12000, "Meldingen er for lang for Slack (maks 12 000 tegn)."), // Slack's limit for markdown_text
  secret: z.string().min(1),
});
