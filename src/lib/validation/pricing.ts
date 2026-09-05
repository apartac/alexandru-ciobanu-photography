import { z } from "zod";

export const PricingPackageSchema = z.object({
  category: z.enum(["foto", "foto-video"]),
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  featuresText: z.string().trim().min(1),
  price: z.string().trim(),
});

export function parseFeaturesText(featuresText: string): string[] {
  return featuresText
    .split("\n")
    .map((feature) => feature.trim())
    .filter(Boolean);
}
