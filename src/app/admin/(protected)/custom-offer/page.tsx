import { getAllPricingPackages, getPricingFeatureRows } from "@/lib/db/pricing";
import { CustomOfferBuilder, type ClientOfferRow, type ClientOfferPackage } from "./custom-offer-builder";

export default async function AdminCustomOfferPage() {
  const [fotoRows, fotoVideoRows, packages] = await Promise.all([
    getPricingFeatureRows("foto"),
    getPricingFeatureRows("foto-video"),
    getAllPricingPackages(),
  ]);

  const rows: ClientOfferRow[] = [...fotoRows, ...fotoVideoRows].map((row) => ({
    id: row._id.toString(),
    category: row.category,
    label: row.label,
  }));

  const clientPackages: ClientOfferPackage[] = packages.map((pkg) => ({
    id: pkg._id.toString(),
    category: pkg.category,
    name: pkg.name,
    description: pkg.description,
    price: pkg.price,
    // A stored note can be `null` in Mongo rather than simply absent (same
    // quirk pricing/page.tsx already coalesces) — normalized to `undefined`
    // here so it matches PackagePdfInputSchema's `note?: string`, which
    // rejects `null` outright.
    features: pkg.features.map((f) => ({ rowId: f.rowId.toString(), note: f.note ?? undefined })),
  }));

  return <CustomOfferBuilder rows={rows} packages={clientPackages} />;
}
