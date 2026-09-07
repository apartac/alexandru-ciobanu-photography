import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

config({ path: ".env.local" });

// One-off migration: the old "photos" collection was one flat list ordered
// by an int, consumed via hardcoded array slices scattered across page
// files (position 0-2 = home+foto-video hero, 3-5 = despre+jurnal hero,
// index 4 doubled as the despre portrait, 6-8 = portofoliu hero, 9-11 = foto
// hero, and the entire list = the home page mosaic). This rewrites those
// documents into the new named-slot shape (see PhotoSlot in
// src/lib/db/models.ts) so each group is independently manageable from
// /admin/photos. Idempotent: a second run finds every doc already has a
// `slot` field and exits without changing anything.
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);
  const photos = db.collection("photos");

  const alreadyMigrated = await photos.countDocuments({ slot: { $exists: true } });
  if (alreadyMigrated > 0) {
    console.log("Already migrated — found documents with a slot field. Nothing to do.");
    await client.close();
    process.exit(0);
  }

  const oldDocs = await photos.find({}).sort({ order: 1 }).toArray();

  // portrait-about is a COPY of index 4, not a move: index 4 must also stay
  // inside hero-about-journal below, since the whole point of the new model
  // is decoupling "appears in the despre/jurnal hero" from "appears as the
  // portrait" while both keep showing the same photo they showed before.
  const groups: { slot: string; docs: typeof oldDocs }[] = [
    { slot: "hero-home-fotovideo", docs: oldDocs.slice(0, 3) },
    { slot: "hero-about-journal", docs: oldDocs.slice(3, 6) },
    { slot: "portrait-about", docs: oldDocs[4] ? [oldDocs[4]] : [] },
    { slot: "hero-portfolio", docs: oldDocs.slice(6, 9) },
    { slot: "hero-photo", docs: oldDocs.slice(9, 12) },
    // The old mosaic used the entire pool, unsliced — including photos also
    // used by heroes above, which is exactly the overlap this migration
    // preserves as an independent copy.
    { slot: "mosaic-home", docs: oldDocs.slice() },
  ];

  for (const { slot, docs } of groups) {
    if (docs.length === 0) continue;
    await photos.insertMany(
      docs.map((doc, index) => ({
        _id: new ObjectId(),
        publicId: doc.publicId,
        secureUrl: doc.secureUrl,
        width: doc.width,
        height: doc.height,
        slot,
        order: index,
      })),
    );
  }

  // Only after every group above has been inserted: a crash partway through
  // leaves harmless duplicate new docs rather than losing data.
  await photos.deleteMany({ slot: { $exists: false } });

  const expectedCounts: Record<string, number> = {
    "hero-home-fotovideo": 3,
    "hero-about-journal": 3,
    "portrait-about": 1,
    "hero-portfolio": 3,
    "hero-photo": 3,
  };
  for (const { slot, docs } of groups) {
    const expected = expectedCounts[slot];
    const note = expected !== undefined && docs.length < expected
      ? `  ⚠ expected ${expected}, add more via /admin/photos`
      : "";
    console.log(`${slot}: ${docs.length} photo(s)${note}`);
  }

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
