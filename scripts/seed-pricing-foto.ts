import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

config({ path: ".env.local" });

// One-off, manual reseed — never wired into build/CI. The old
// pricingPackages documents (features: string[]) are structurally
// incompatible with the new comparative-matrix model the moment this code
// ships, so both collections are wiped and rebuilt here: "foto" gets the
// real reference content (transcribed from the previous site,
// alexandruciobanu.ro/pachet-foto-{premium,top,exclusiv}), "foto-video"
// starts empty since no equivalent reference content exists — fill it in
// from /admin/pricing afterwards.
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);

  await db.collection("pricingFeatureRows").deleteMany({});
  await db.collection("pricingPackages").deleteMany({});

  const rowLabels = [
    "Un fotograf",
    "Un fotograf asistent",
    "Pregătirea mirilor",
    "Cununie civilă (în aceeași zi) fără costuri suplimentare",
    "Cununie religioasă",
    "Ședință foto miri – invitați",
    "Ședință foto miri",
    "Documentare completă a evenimentului",
    "Ședință foto după nuntă „Trash the Dress” (gratuit)",
    "Fotografii nelimitat",
    "Galerie privată online",
    "Toate fotografiile editate",
    "Livrare în două formate (rezoluție mare + web)",
    "Album foto cadou",
  ];
  const rowIds = rowLabels.map(() => new ObjectId());

  await db.collection("pricingFeatureRows").insertMany(
    rowLabels.map((label, index) => ({
      _id: rowIds[index],
      category: "foto",
      order: index,
      label,
    })),
  );

  const [
    photographer,
    assistant,
    prep,
    civilWedding,
    religiousWedding,
    coupleGuestsShoot,
    coupleShoot,
    fullCoverage,
    trashTheDress,
    photoCount,
    onlineGallery,
    allEdited,
    twoFormats,
    album,
  ] = rowIds;

  const always = [
    photographer,
    prep,
    civilWedding,
    religiousWedding,
    coupleGuestsShoot,
    coupleShoot,
    fullCoverage,
    trashTheDress,
    onlineGallery,
    allEdited,
    twoFormats,
  ].map((rowId) => ({ rowId }));

  await db.collection("pricingPackages").insertMany([
    {
      _id: new ObjectId(),
      category: "foto",
      order: 0,
      name: "Pachetul Foto Premium",
      description: "Acoperire foto completă pentru evenimente mai mici sau medii.",
      price: "1.000 €",
      showPrice: true,
      featured: false,
      features: [
        ...always,
        { rowId: photoCount, note: "minim 1000 fotografii" },
        { rowId: album, note: "album 30×30" },
      ],
    },
    {
      _id: new ObjectId(),
      category: "foto",
      order: 1,
      name: "Pachetul Foto Top",
      description: "Cel mai vândut pachet foto.",
      price: "1.500 €",
      showPrice: true,
      featured: true,
      features: [
        ...always,
        { rowId: assistant },
        { rowId: photoCount, note: "minim 1300 fotografii" },
        { rowId: album, note: "album 30×30" },
      ],
    },
    {
      _id: new ObjectId(),
      category: "foto",
      order: 2,
      name: "Pachetul Foto Exclusiv",
      description: "Acoperire completă cu al doilea fotograf, pentru evenimente mari.",
      price: "1.900 €",
      showPrice: true,
      featured: false,
      features: [
        ...always,
        { rowId: assistant },
        { rowId: photoCount, note: "minim 1500 fotografii" },
        {
          rowId: album,
          note: "album 30×30, album nași 25×25, album părinți 20×20 (2 buc)",
        },
      ],
    },
  ]);

  console.log("Seeded pricingFeatureRows + pricingPackages for 'foto'. 'foto-video' left empty.");

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
