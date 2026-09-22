import { ObjectId } from "mongodb";
import { getDb } from "./get-db";
import { toObjectId } from "./object-id";
import type { Testimonial, TestimonialPlacement } from "./models";

export async function getTestimonials(
  placement: TestimonialPlacement,
): Promise<Testimonial[]> {
  const db = await getDb();
  return db
    .collection<Testimonial>("testimonials")
    .find({ placement }, { sort: { order: 1 } })
    .toArray();
}

export interface TestimonialInput {
  text: string;
  author: string;
}

// Same pattern as createVideoItem: returns the created doc (with its real
// _id) so the admin UI can add it to local state without a full refresh.
// `order` is scoped to this testimonial's own placement — "home" and "work"
// each keep their own 0-based ordering within the one shared collection.
export async function createTestimonial(
  placement: TestimonialPlacement,
  input: TestimonialInput,
): Promise<Testimonial> {
  const db = await getDb();
  const count = await db.collection("testimonials").countDocuments({ placement });
  const doc: Testimonial = { _id: new ObjectId(), placement, order: count, ...input };
  await db.collection<Testimonial>("testimonials").insertOne(doc);
  return doc;
}

export async function updateTestimonial(id: string, input: TestimonialInput): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection<Testimonial>("testimonials").updateOne({ _id }, { $set: { ...input } });
}

export async function deleteTestimonialById(id: string): Promise<void> {
  const _id = toObjectId(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("testimonials").deleteOne({ _id });
}

// Same pattern as reorderVideoItems: bulkWrite driven by the admin's current
// local draft order. The admin UI only ever passes ids from one placement
// group at a time, so this naturally never touches the other group's order.
export async function reorderTestimonials(orderedIds: string[]): Promise<void> {
  const db = await getDb();
  const ops = orderedIds
    .map((id) => toObjectId(id))
    .filter((id): id is ObjectId => id !== null)
    .map((_id, index) => ({
      updateOne: { filter: { _id }, update: { $set: { order: index } } },
    }));
  if (ops.length) await db.collection("testimonials").bulkWrite(ops);
}
