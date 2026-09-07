import { ObjectId } from "mongodb";
import { getDb } from "./get-db";
import type { PricingCategory, PricingPackage, PricingFeatureRow } from "./models";
import type { PricingCategoryMatrixInput } from "@/lib/validation/pricing";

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

export async function getPricingFeatureRows(
  category: PricingCategory,
): Promise<PricingFeatureRow[]> {
  const db = await getDb();
  return db
    .collection<PricingFeatureRow>("pricingFeatureRows")
    .find({ category }, { sort: { order: 1 } })
    .toArray();
}

// Rows and packages for one category are edited together as a single
// comparative matrix and saved as a whole: existing rows/packages for that
// category are wiped and replaced with what was submitted. Not a Mongo
// transaction — nothing in this codebase uses multi-document transactions —
// so there is a brief window where the category has no rows/packages; an
// acceptable trade-off for a single-admin, low-traffic tool.
export async function replacePricingCategory(input: PricingCategoryMatrixInput): Promise<void> {
  const db = await getDb();

  const rowIdByClientId = new Map<string, ObjectId>();
  const rowDocs = input.rows.map((row, index) => {
    const _id = new ObjectId();
    rowIdByClientId.set(row.clientId, _id);
    return { _id, category: input.category, order: index, label: row.label };
  });

  const packageDocs = input.packages.map((pkg, index) => ({
    _id: new ObjectId(),
    category: input.category,
    order: index,
    name: pkg.name,
    description: pkg.description,
    price: pkg.price,
    showPrice: pkg.showPrice,
    featured: pkg.featured,
    features: pkg.features
      .map((f) => {
        const rowId = rowIdByClientId.get(f.rowClientId);
        return rowId ? { rowId, note: f.note } : null;
      })
      .filter((f): f is { rowId: ObjectId; note: string | undefined } => f !== null),
  }));

  await db.collection("pricingFeatureRows").deleteMany({ category: input.category });
  await db.collection("pricingPackages").deleteMany({ category: input.category });
  if (rowDocs.length) await db.collection("pricingFeatureRows").insertMany(rowDocs);
  if (packageDocs.length) await db.collection("pricingPackages").insertMany(packageDocs);
}
