import { getDb } from "./get-db";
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
