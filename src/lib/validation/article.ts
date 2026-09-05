import { z } from "zod";

export const ArticleSchema = z.object({
  title: z.string().trim().min(1),
  category: z.string().trim().min(1),
  date: z.string().trim().min(1),
  excerpt: z.string().trim().min(1),
  bodyText: z.string().trim().min(1),
});

export function parseBodyText(bodyText: string): string[] {
  return bodyText
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
