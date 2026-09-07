import { z } from "zod";

export const PricingYearSchema = z.object({
  pricingYear: z.coerce.number().int().min(2000).max(2100),
});
