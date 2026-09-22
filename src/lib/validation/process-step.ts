import { z } from "zod";

// Only title/description are ever edited from the admin — "step" (01-04)
// and the set of 4 steps itself are fixed, seeded once, never
// added/removed/reordered here (see ProcessStepsManager).
export const ProcessStepInputSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export const ProcessStepsFormSchema = z.object({
  steps: z.array(ProcessStepInputSchema).min(1),
});

export type ProcessStepsFormInput = z.infer<typeof ProcessStepsFormSchema>;
