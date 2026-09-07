import { ObjectId } from "mongodb";
import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import type { VideoItem } from "./models";

export async function getVideoItems(): Promise<VideoItem[]> {
  const db = await getDb();
  return db
    .collection<VideoItem>("videoItems")
    .find({}, { sort: { order: 1 } })
    .toArray();
}

export async function getVideoItemById(id: string): Promise<VideoItem | null> {
  const _id = toObjectId(id);
  if (!_id) return null;
  const db = await getDb();
  return db.collection<VideoItem>("videoItems").findOne({ _id });
}

export interface VideoItemInput {
  title: string;
  embedCode: string;
}

// Returns the created doc (with its real _id) so the admin UI can add it to
// local state without waiting on a full page refresh — same reason
// appendSlotPhotos returns its created photos instead of void.
export async function createVideoItem(input: VideoItemInput): Promise<VideoItem> {
  const db = await getDb();
  const count = await db.collection("videoItems").countDocuments();
  const doc: VideoItem = { _id: new ObjectId(), ...input, order: count };
  await db.collection<VideoItem>("videoItems").insertOne(doc);
  return doc;
}

export async function updateVideoItem(id: string, input: VideoItemInput): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection<VideoItem>("videoItems").updateOne({ _id }, { $set: { ...input } });
}

export async function deleteVideoItemById(id: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("videoItems").deleteOne({ _id });
}

// Same pattern as reorderSlotPhotos: bulkWrite driven by the admin's current
// local draft order.
export async function reorderVideoItems(orderedIds: string[]): Promise<void> {
  const db = await getDb();
  const ops = orderedIds
    .map((id) => toObjectId(id))
    .filter((id): id is ObjectId => id !== null)
    .map((_id, index) => ({
      updateOne: { filter: { _id }, update: { $set: { order: index } } },
    }));
  if (ops.length) await db.collection("videoItems").bulkWrite(ops);
}
