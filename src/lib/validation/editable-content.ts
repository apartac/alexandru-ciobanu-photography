import { z } from "zod";

// Mirrors src/lib/content/editable-content.ts's EditableContent interface
// field for field — every leaf is a required, non-empty string (or an array
// of them), same as the rest of the admin's Zod schemas (see
// validation/pricing.ts). Kept as one flat object since the whole document
// is always saved together, as one payload, from the admin's content editor.
const RequiredString = z.string().trim().min(1, "Câmp obligatoriu");

export const EditableContentSchema = z.object({
  home: z.object({
    heroTitleLines: z.array(RequiredString).min(1),
    intro: RequiredString,
    packagesEyebrow: RequiredString,
    packagesTitle: RequiredString,
    photoPackageDescription: RequiredString,
    photoVideoPackageDescription: RequiredString,
  }),
  about: z.object({
    heroSubtitle: RequiredString,
    heroBandTitle: RequiredString,
    heroBandLine1: RequiredString,
    heroBandLine2: RequiredString,
    forMoreThan: RequiredString,
    yearsCount: RequiredString,
    years: RequiredString,
    photographEvents: RequiredString,
    capturingTitle: RequiredString,
    capturingParagraph1: RequiredString,
    capturingParagraph2: RequiredString,
    capturingParagraph3: RequiredString,
    authenticHeadingPart1: RequiredString,
    authenticHeadingEmphasis: RequiredString,
    authenticHeadingPart2: RequiredString,
    forCouples: RequiredString,
    honestImages: RequiredString,
    coupleNames: RequiredString,
    bioParagraph: RequiredString,
    goodFitTitle: RequiredString,
    goodFitParagraph: RequiredString,
    portraitAlt: RequiredString,
  }),
  work: z.object({
    heroSubtitle: RequiredString,
  }),
  videoPortfolio: z.object({
    heroSubtitle: RequiredString,
  }),
  foto: z.object({
    subtitleTemplate: RequiredString,
    intro: RequiredString,
    processHeading: RequiredString,
  }),
  fotoVideo: z.object({
    subtitleTemplate: RequiredString,
    intro: RequiredString,
    processHeading: RequiredString,
  }),
  journal: z.object({
    heroSubtitle: RequiredString,
  }),
  contact: z.object({
    title: RequiredString,
    intro: RequiredString,
  }),
  footer: z.object({
    tagline: RequiredString,
    address: RequiredString,
  }),
  business: z.object({
    email: z.string().trim().email(),
    phoneE164: RequiredString,
    phoneDisplay: RequiredString,
  }),
});

export type EditableContentInput = z.infer<typeof EditableContentSchema>;
