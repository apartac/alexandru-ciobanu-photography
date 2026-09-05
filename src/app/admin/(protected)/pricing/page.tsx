import { getAllPricingPackages } from "@/lib/db/pricing";
import { PricingManager, type ClientPricingPackage } from "./pricing-manager";

export default async function AdminPricingPage() {
  const packages = await getAllPricingPackages();

  const items: ClientPricingPackage[] = packages.map((pkg) => ({
    id: pkg._id.toString(),
    category: pkg.category,
    name: pkg.name,
    description: pkg.description,
    featuresText: pkg.features.join("\n"),
    featured: pkg.featured,
    price: pkg.price,
    showPrice: pkg.showPrice,
  }));

  return <PricingManager packages={items} />;
}
