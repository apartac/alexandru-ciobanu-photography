import { z } from "zod";

// A whole category (Foto or Foto Video) is edited and saved together as one
// comparative matrix — rows (feature labels) and packages (tiers) reference
// each other by a client-generated `clientId` rather than a real Mongo id,
// since new rows/packages added in the same editing session don't have one
// yet. The server assigns fresh ObjectIds on every save (see
// replacePricingCategory in src/lib/db/pricing.ts) — safe because nothing
// outside these two collections ever stores a package/row id.
export const PricingFeatureRowInputSchema = z.object({
  clientId: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

export const PricingFeatureStatusInputSchema = z.object({
  rowClientId: z.string().trim().min(1),
  note: z.string().trim().max(200).optional(),
});

export const PricingPackageInputSchema = z.object({
  clientId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  price: z.string().trim(),
  showPrice: z.boolean(),
  featured: z.boolean(),
  features: z.array(PricingFeatureStatusInputSchema),
});

export const PricingCategoryMatrixSchema = z
  .object({
    category: z.enum(["foto", "foto-video"]),
    rows: z.array(PricingFeatureRowInputSchema),
    packages: z.array(PricingPackageInputSchema),
  })
  .superRefine((data, ctx) => {
    const rowIds = new Set(data.rows.map((r) => r.clientId));
    if (rowIds.size !== data.rows.length) {
      ctx.addIssue({ code: "custom", message: "Rânduri cu id duplicat.", path: ["rows"] });
    }
    const packageIds = new Set(data.packages.map((p) => p.clientId));
    if (packageIds.size !== data.packages.length) {
      ctx.addIssue({ code: "custom", message: "Pachete cu id duplicat.", path: ["packages"] });
    }
    data.packages.forEach((pkg, pi) => {
      pkg.features.forEach((f, fi) => {
        if (!rowIds.has(f.rowClientId)) {
          ctx.addIssue({
            code: "custom",
            message: "Rând inexistent referit.",
            path: ["packages", pi, "features", fi, "rowClientId"],
          });
        }
      });
    });
  });

export type PricingCategoryMatrixInput = z.infer<typeof PricingCategoryMatrixSchema>;

// The admin's "Descarcă PDF" button (src/app/admin/(protected)/pricing/pdf-actions.ts)
// renders from the editor's current draft state, not a saved Mongo document —
// so it can be used before hitting "Salvează". Validated the same way as any
// other server-action input.
export const PackagePdfInputSchema = z.object({
  categoryLabel: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  price: z.string().trim().optional(),
  items: z.array(
    z.object({
      label: z.string().trim().min(1),
      note: z.string().trim().optional(),
    }),
  ),
});

export type PackagePdfInputData = z.infer<typeof PackagePdfInputSchema>;
