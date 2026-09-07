import { getPricingPackages, getPricingFeatureRows } from "@/lib/db/pricing";
import { getPricingYear } from "@/lib/db/settings";
import { PricingManager, type ClientPricingCategory } from "./pricing-manager";

async function loadCategory(category: "foto" | "foto-video"): Promise<ClientPricingCategory> {
  const [rows, packages] = await Promise.all([
    getPricingFeatureRows(category),
    getPricingPackages(category),
  ]);

  return {
    rows: rows.map((row) => ({ clientId: row._id.toString(), label: row.label })),
    packages: packages.map((pkg) => {
      const cells: Record<string, { included: boolean; note: string }> = {};
      for (const status of pkg.features) {
        cells[status.rowId.toString()] = { included: true, note: status.note ?? "" };
      }
      return {
        clientId: pkg._id.toString(),
        name: pkg.name,
        description: pkg.description,
        price: pkg.price,
        showPrice: pkg.showPrice,
        featured: pkg.featured,
        cells,
      };
    }),
  };
}

export default async function AdminPricingPage() {
  const [foto, fotoVideo, pricingYear] = await Promise.all([
    loadCategory("foto"),
    loadCategory("foto-video"),
    getPricingYear(),
  ]);

  return (
    <PricingManager initialFoto={foto} initialFotoVideo={fotoVideo} initialPricingYear={pricingYear} />
  );
}
