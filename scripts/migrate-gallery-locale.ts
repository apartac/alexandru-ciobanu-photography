import { config } from "dotenv";
import { MongoClient } from "mongodb";

config({ path: ".env.local" });

// One-off migration: collapses Gallery.title/category from the old bilingual
// { ro, en } shape to a plain string (the English half is discarded — the
// site is Romanian-only from here on). Idempotent: a second run finds no
// documents matching "title.ro" and does nothing.
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);

  const galleries = db.collection("galleries");
  const docs = await galleries
    .find({ "title.ro": { $exists: true } })
    .toArray();

  for (const doc of docs) {
    await galleries.updateOne(
      { _id: doc._id },
      { $set: { title: doc.title.ro, category: doc.category.ro } },
    );
  }

  console.log(`Migrated ${docs.length} galleries from {ro,en} to plain string title/category.`);

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
