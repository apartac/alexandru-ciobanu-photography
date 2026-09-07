import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

config({ path: ".env.local" });

// One-off migration: the pool started with two slots shared between two
// pages each — "hero-home-fotovideo" (Acasă + Foto Video) and
// "hero-about-journal" (Despre + Jurnal) — matching the original site's
// behavior where both pages in each pair really did show the exact same
// photos. The site owner asked for every page to be independently editable
// instead, so each shared slot is split into two: the existing photos are
// COPIED into both of the new slots (not moved), so both pages keep showing
// exactly what they showed before this migration runs, and can be edited
// independently from here on. Idempotent: a second run finds no documents
// in either old slot and exits without changing anything.
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);
  const photos = db.collection("photos");

  const splits: { oldSlot: string; newSlots: [string, string] }[] = [
    { oldSlot: "hero-home-fotovideo", newSlots: ["hero-home", "hero-fotovideo"] },
    { oldSlot: "hero-about-journal", newSlots: ["hero-about", "hero-journal"] },
  ];

  let didAnything = false;

  for (const { oldSlot, newSlots } of splits) {
    const oldDocs = await photos.find({ slot: oldSlot }).sort({ order: 1 }).toArray();
    if (oldDocs.length === 0) {
      console.log(`${oldSlot}: nothing to migrate.`);
      continue;
    }
    didAnything = true;

    for (const newSlot of newSlots) {
      await photos.insertMany(
        oldDocs.map((doc, index) => ({
          _id: new ObjectId(),
          publicId: doc.publicId,
          secureUrl: doc.secureUrl,
          width: doc.width,
          height: doc.height,
          slot: newSlot,
          order: index,
        })),
      );
      console.log(`${newSlot}: ${oldDocs.length} photo(s) (copied from ${oldSlot})`);
    }

    await photos.deleteMany({ slot: oldSlot });
  }

  if (!didAnything) {
    console.log("Already migrated — nothing to do.");
  }

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
