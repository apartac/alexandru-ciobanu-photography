import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import { slugify } from "@/lib/slugify";
import type { Gallery, Photo } from "./models";

export async function getGalleries(): Promise<Gallery[]> {
  const db = await getDb();
  return db
    .collection<Gallery>("galleries")
    .find({}, { sort: { order: 1 } })
    .toArray();
}

export async function getGalleryById(id: string): Promise<Gallery | null> {
  const _id = toObjectId(id);
  if (!_id) return null;
  const db = await getDb();
  return db.collection<Gallery>("galleries").findOne({ _id });
}

export async function getGalleryBySlug(slug: string): Promise<Gallery | null> {
  const db = await getDb();
  return db.collection<Gallery>("galleries").findOne({ slug });
}

export interface GalleryInput {
  title: { ro: string; en: string };
  category: { ro: string; en: string };
  location: string;
}

export async function createGallery(input: GalleryInput): Promise<void> {
  const db = await getDb();
  const count = await db.collection("galleries").countDocuments();
  await db.collection<Omit<Gallery, "_id">>("galleries").insertOne({
    ...input,
    slug: slugify(input.title.ro),
    order: count,
    images: [],
  });
}

export async function updateGallery(id: string, input: GalleryInput): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db
    .collection<Gallery>("galleries")
    .updateOne({ _id }, { $set: { ...input, slug: slugify(input.title.ro) } });
}

export async function deleteGalleryById(id: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("galleries").deleteOne({ _id });
}

export async function addGalleryImages(id: string, photos: Photo[]): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db
    .collection<Gallery>("galleries")
    .updateOne({ _id }, { $push: { images: { $each: photos } } });
}

export async function removeGalleryImage(id: string, publicId: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection<Gallery>("galleries").updateOne({ _id }, { $pull: { images: { publicId } } });
}

export async function setGalleryCoverImage(id: string, publicId: string): Promise<void> {
  const gallery = await getGalleryById(id);
  if (!gallery) return;
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  const reordered = [
    ...gallery.images.filter((image) => image.publicId === publicId),
    ...gallery.images.filter((image) => image.publicId !== publicId),
  ];
  await db.collection<Gallery>("galleries").updateOne({ _id }, { $set: { images: reordered } });
}
