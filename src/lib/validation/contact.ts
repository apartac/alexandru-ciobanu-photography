import { z } from "zod";

export const ContactSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1),
  eventDate: z.string().trim().min(1),
  message: z.string().trim().min(1),
});
