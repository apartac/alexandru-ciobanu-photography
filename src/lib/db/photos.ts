import { ObjectId } from "mongodb";
import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import { PHOTO_SLOTS, type Photo, type PhotoSlot } from "./models";

interface PhotoDoc extends Photo {
  _id: ObjectId;
  slot: PhotoSlot;
  order: number;
}

export interface AdminPhoto extends Photo {
  id: string;
}

function toAdminPhoto(doc: PhotoDoc): AdminPhoto {
  const { _id, publicId, secureUrl, width, height } = doc;
  return { id: _id.toString(), publicId, secureUrl, width, height };
}

// Public read — every site page goes through this. Strips _id/slot/order so
// callers keep passing a plain Photo[] into HomeHero/AtmosphereHero/PhotoMosaic
// unchanged, same contract the old getPhotoPool() had.
export async function getSlotPhotos(slot: PhotoSlot): Promise<Photo[]> {
  const db = await getDb();
  const docs = await db
    .collection<PhotoDoc>("photos")
    .find({ slot }, { sort: { order: 1 } })
    .toArray();
  return docs.map(({ publicId, secureUrl, width, height }) => ({ publicId, secureUrl, width, height }));
}

// Admin read — every slot in one query, every key always present (empty
// array default) so the manager UI never has to guard for a missing group.
export async function getAllPhotosBySlot(): Promise<Record<PhotoSlot, AdminPhoto[]>> {
  const db = await getDb();
  const docs = await db
    .collection<PhotoDoc>("photos")
    .find({}, { sort: { slot: 1, order: 1 } })
    .toArray();
  const bySlot = Object.fromEntries(PHOTO_SLOTS.map((slot) => [slot, [] as AdminPhoto[]])) as Record<
    PhotoSlot,
    AdminPhoto[]
  >;
  for (const doc of docs) bySlot[doc.slot].push(toAdminPhoto(doc));
  return bySlot;
}

// Appends at the end of the slot (order = current count..). Only safe
// because deletePhotoById always renumbers the remaining docs back to a
// dense 0..n-1 first — if order could have gaps, `count` could collide with
// an existing value instead of landing after it.
export async function appendSlotPhotos(slot: PhotoSlot, photos: Photo[]): Promise<AdminPhoto[]> {
  if (photos.length === 0) return [];
  const db = await getDb();
  const count = await db.collection("photos").countDocuments({ slot });
  const docs: PhotoDoc[] = photos.map((photo, index) => ({
    _id: new ObjectId(),
    ...photo,
    slot,
    order: count + index,
  }));
  await db.collection<PhotoDoc>("photos").insertMany(docs);
  return docs.map(toAdminPhoto);
}

// Read-before-delete (same precedent as deleteGallery): the publicId is
// needed by the caller for Cloudinary cleanup, and it's gone from Mongo once
// this returns. Also renumbers the slot's remaining docs to keep `order`
// dense — see appendSlotPhotos above for why that matters.
export async function deletePhotoById(id: string): Promise<Photo | null> {
  const _id = toObjectId(id);
  if (!_id) return null;
  const db = await getDb();
  const doc = await db.collection<PhotoDoc>("photos").findOne({ _id });
  if (!doc) return null;

  await db.collection("photos").deleteOne({ _id });

  const remaining = await db
    .collection<PhotoDoc>("photos")
    .find({ slot: doc.slot })
    .sort({ order: 1 })
    .toArray();
  await Promise.all(
    remaining
      .filter((p, index) => p.order !== index)
      .map((p, index) => db.collection("photos").updateOne({ _id: p._id }, { $set: { order: index } })),
  );

  const { publicId, secureUrl, width, height } = doc;
  return { publicId, secureUrl, width, height };
}

// `orderedIds` is the admin's current local draft order. Scoped by `slot` in
// the filter too, as defense-in-depth against a ordered list from a
// different slot — the input only ever comes from the admin's own UI, but
// every other server action in this codebase validates server-side anyway.
export async function reorderSlotPhotos(slot: PhotoSlot, orderedIds: string[]): Promise<void> {
  const db = await getDb();
  const ops = orderedIds
    .map((id) => toObjectId(id))
    .filter((id): id is ObjectId => id !== null)
    .map((_id, index) => ({
      updateOne: { filter: { _id, slot }, update: { $set: { order: index } } },
    }));
  if (ops.length) await db.collection("photos").bulkWrite(ops);
}
