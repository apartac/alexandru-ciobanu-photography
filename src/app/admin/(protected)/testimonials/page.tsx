import { getTestimonials } from "@/lib/db/testimonials";
import type { Testimonial } from "@/lib/db/models";
import { TestimonialsManager, type ClientTestimonial } from "./testimonials-manager";

function toClient(items: Testimonial[]): ClientTestimonial[] {
  return items.map((item) => ({ id: item._id.toString(), text: item.text, author: item.author }));
}

export default async function AdminTestimonialsPage() {
  const [home, work] = await Promise.all([getTestimonials("home"), getTestimonials("work")]);

  return <TestimonialsManager initialHome={toClient(home)} initialWork={toClient(work)} />;
}
