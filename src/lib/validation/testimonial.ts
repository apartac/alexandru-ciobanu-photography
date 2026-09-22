import { z } from "zod";

export const TestimonialSchema = z.object({
  text: z.string().trim().min(1),
  author: z.string().trim().min(1),
});

export const PlacementSchema = z.enum(["home", "work"]);
