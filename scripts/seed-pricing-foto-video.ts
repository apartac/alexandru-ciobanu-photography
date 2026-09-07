import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

config({ path: ".env.local" });

// One-off, manual reseed — never wired into build/CI. Scoped to the
// "foto-video" category only (unlike scripts/seed-pricing-foto.ts, which
// predates this one and wipes both categories) so it can run independently
// without touching the already-seeded "foto" packages. Content transcribed
// from the previous site, alexandruciobanu.ro/pachet-foto-video-{premium,top,
// exclusiv} — price for "Top" confirmed as 2.500 € (the package's own detail
// page showed a conflicting 1.500 €, identical to the photo-only Top tier;
// the site owner confirmed 2.500 € as correct).
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);

  await db.collection("pricingFeatureRows").deleteMany({ category: "foto-video" });
  await db.collection("pricingPackages").deleteMany({ category: "foto-video" });

  const rowLabels = [
    "Un fotograf",
    "Un videograf",
    "Echipă suplimentară (asistent foto-video / al doilea fotograf și videograf)",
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
    "Filmul de nuntă",
    "Sunetul formației preluat digital",
    "Filmare cu două camere la ceremonia religioasă",
    "Filmare cu două camere la petrecere",
    "Clip artistic la alegere (Remember the Day / Reels Instagram)",
    "Dronă (dacă legea permite în locația evenimentului)",
    "Editare selecție Wedding Preview (50–100 fotografii, în 4 zile)",
  ];
  const rowIds = rowLabels.map(() => new ObjectId());

  await db.collection("pricingFeatureRows").insertMany(
    rowLabels.map((label, index) => ({
      _id: rowIds[index],
      category: "foto-video",
      order: index,
      label,
    })),
  );

  const [
    photographer,
    videographer,
    extraCrew,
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
    filmLength,
    soundFeed,
    twoCamerasCeremony,
    twoCamerasParty,
    artClip,
    drone,
    weddingPreview,
  ] = rowIds;

  const always = [
    photographer,
    videographer,
    prep,
    civilWedding,
    religiousWedding,
    coupleGuestsShoot,
    coupleShoot,
    fullCoverage,
    onlineGallery,
    allEdited,
    twoFormats,
    soundFeed,
  ].map((rowId) => ({ rowId }));

  await db.collection("pricingPackages").insertMany([
    {
      _id: new ObjectId(),
      category: "foto-video",
      order: 0,
      name: "Pachetul Foto Video Premium",
      description: "Foto și video împreună, acoperire completă pentru evenimente mai mici sau medii.",
      price: "1.800 €",
      showPrice: true,
      featured: false,
      features: [
        ...always,
        { rowId: photoCount, note: "minim 1000 fotografii" },
        { rowId: filmLength, note: "2–5 ore, în funcție de eveniment" },
        { rowId: artClip, note: "Remember the Day (2–4 min) sau Reels Instagram" },
      ],
    },
    {
      _id: new ObjectId(),
      category: "foto-video",
      order: 1,
      name: "Pachetul Foto Video Top",
      description: "Cel mai vândut pachet foto-video.",
      price: "2.500 €",
      showPrice: true,
      featured: true,
      features: [
        ...always,
        { rowId: extraCrew, note: "un asistent foto-video, care execută ambele servicii după caz" },
        { rowId: trashTheDress },
        { rowId: photoCount, note: "minim 1000 fotografii" },
        { rowId: album, note: "album 30×30" },
        { rowId: filmLength, note: "2–5 ore, în funcție de eveniment" },
        { rowId: twoCamerasCeremony },
        { rowId: twoCamerasParty },
        { rowId: artClip, note: "Remember the Day (2–4 min) sau Reels Instagram" },
        { rowId: drone },
      ],
    },
    {
      _id: new ObjectId(),
      category: "foto-video",
      order: 2,
      name: "Pachetul Foto Video Exclusiv",
      description: "Echipă completă — al doilea fotograf și al doilea videograf, pentru evenimente mari.",
      price: "3.300 €",
      showPrice: true,
      featured: false,
      features: [
        ...always,
        { rowId: extraCrew, note: "fotograf secund și al doilea videograf (echipă dublă completă)" },
        { rowId: trashTheDress },
        { rowId: photoCount, note: "minim 1500 fotografii" },
        { rowId: album, note: "album miri 30×30, album nași 25×25, două albume părinți 20×20" },
        { rowId: filmLength, note: "modern, necronologic, 45–90 min, sau clasic 2–5 ore, la alegere" },
        { rowId: twoCamerasCeremony },
        { rowId: twoCamerasParty },
        { rowId: artClip, note: "Remember the Day (2–4 min) sau Reels Instagram (20–40 sec)" },
        { rowId: drone },
        { rowId: weddingPreview },
      ],
    },
  ]);

  console.log("Seeded pricingFeatureRows + pricingPackages for 'foto-video'.");

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
