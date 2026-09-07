import { z } from "zod";

export const GallerySchema = z.object({
  title: z.string().trim().min(1),
  category: z.string().trim().min(1),
  location: z.string().trim().min(1),
});
