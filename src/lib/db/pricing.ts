import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import type { PricingCategory, PricingPackage } from "./models";

export async function getPricingPackages(
  category: PricingCategory,
): Promise<PricingPackage[]> {
  const db = await getDb();
  return db
    .collection<PricingPackage>("pricingPackages")
    .find({ category }, { sort: { order: 1 } })
    .toArray();
}

export async function getAllPricingPackages(): Promise<PricingPackage[]> {
  const db = await getDb();
  return db
    .collection<PricingPackage>("pricingPackages")
    .find({}, { sort: { category: 1, order: 1 } })
    .toArray();
}

export interface PricingPackageInput {
  category: PricingCategory;
  name: string;
  description: string;
  features: string[];
  featured: boolean;
  price: string;
  showPrice: boolean;
}

export async function createPricingPackage(input: PricingPackageInput): Promise<void> {
  const db = await getDb();
  const count = await db.collection("pricingPackages").countDocuments({ category: input.category });
  await db.collection<Omit<PricingPackage, "_id">>("pricingPackages").insertOne({
    ...input,
    order: count,
  });
}

export async function updatePricingPackage(
  id: string,
  input: PricingPackageInput,
): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection<PricingPackage>("pricingPackages").updateOne({ _id }, { $set: input });
}

export async function deletePricingPackageById(id: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("pricingPackages").deleteOne({ _id });
}
