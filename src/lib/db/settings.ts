import { getDb } from "./get-db";
import type { SiteSettings } from "./models";

const SETTINGS_DOC_ID = "site";
const DEFAULT_PRICING_YEAR = 2026;

export async function getPricingYear(): Promise<number> {
  const db = await getDb();
  const doc = await db.collection<SiteSettings>("settings").findOne({ _id: SETTINGS_DOC_ID });
  return doc?.pricingYear ?? DEFAULT_PRICING_YEAR;
}

export async function setPricingYear(pricingYear: number): Promise<void> {
  const db = await getDb();
  await db
    .collection<SiteSettings>("settings")
    .updateOne({ _id: SETTINGS_DOC_ID }, { $set: { pricingYear } }, { upsert: true });
}
