import { config } from "dotenv";
import { MongoClient } from "mongodb";
import { slugify } from "./slugify";
import { galleries as gallerySeeds } from "./data/galleries";
import { testimonials as testimonialSeeds } from "./data/testimonials";
import { pricingPackages as pricingSeeds } from "./data/pricing-packages";
import { processSteps as processStepSeeds } from "./data/process-steps";

config({ path: ".env.local" });

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env.local");

  // Standalone script: its own client, own lifecycle — src/lib/mongodb.ts's
  // client is a dev-hot-reload singleton, not meant for a one-shot run.
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);

  console.warn(
    "This will REPLACE all documents in galleries/testimonials/pricingPackages/processSteps," +
      " and clear photos/articles entirely.\n" +
      "Not meant to run once real admin-entered content exists.",
  );

  // No more Picsum-backed mock photo pool — real photos only come from
  // Alexandru's own Cloudinary uploads via the admin panel (/admin/galleries,
  // /admin/journal) from here on, so this pool and any article that only had
  // a placeholder cover are cleared rather than reseeded.
  console.log("Clearing mock photo pool...");
  await db.collection("photos").deleteMany({});

  console.log("Clearing mock articles (coverImage must be a real upload — recreate via /admin/journal)...");
  await db.collection("articles").deleteMany({});

  console.log("Seeding galleries (metadata only — add real photos via /admin/galleries)...");
  await db.collection("galleries").deleteMany({});
  await db.collection("galleries").insertMany(
    gallerySeeds.map((gallery, index) => ({
      slug: slugify(gallery.title.ro),
      order: index,
      title: gallery.title,
      category: gallery.category,
      location: gallery.location,
      images: [],
    })),
  );

  console.log("Seeding testimonials...");
  await db.collection("testimonials").deleteMany({});
  await db.collection("testimonials").insertMany(
    testimonialSeeds.map((testimonial, index) => ({
      text: testimonial.text,
      author: testimonial.author,
      placement: testimonial.placement,
      order: index,
    })),
  );

  console.log("Seeding pricing packages...");
  await db.collection("pricingPackages").deleteMany({});
  await db.collection("pricingPackages").insertMany(
    pricingSeeds.map((pkg, index) => ({ ...pkg, order: index % 3 })),
  );

  console.log("Seeding process steps...");
  await db.collection("processSteps").deleteMany({});
  await db.collection("processSteps").insertMany(
    processStepSeeds.map((step, index) => ({ ...step, order: index })),
  );

  console.log("Seed complete:", {
    galleries: gallerySeeds.length,
    testimonials: testimonialSeeds.length,
    pricingPackages: pricingSeeds.length,
    processSteps: processStepSeeds.length,
  });

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
