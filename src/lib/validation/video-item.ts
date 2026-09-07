import { z } from "zod";

export const VideoItemSchema = z.object({
  title: z.string().trim().min(1),
  embedCode: z.string().trim().min(1).max(20000),
});
