import { z } from "zod";

export const GallerySchema = z.object({
  titleRo: z.string().trim().min(1),
  titleEn: z.string().trim().min(1),
  categoryRo: z.string().trim().min(1),
  categoryEn: z.string().trim().min(1),
  location: z.string().trim().min(1),
});
