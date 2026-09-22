"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonialById,
  reorderTestimonials as reorderTestimonialsDb,
} from "@/lib/db/testimonials";
import { TestimonialSchema, PlacementSchema } from "@/lib/validation/testimonial";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface TestimonialFormState {
  status: "idle" | "success" | "error";
  message?: string;
  saved?: { id: string; text: string; author: string };
}

function revalidateTestimonialPaths() {
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  revalidatePath("/portofoliu");
}

async function enforceAdminRateLimit(): Promise<void> {
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("testimonials");
  if (!allowed) throw new Error(`Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.`);
}

// Manages both placements sharing the "testimonials" collection: "home" (the
// homepage carousel) and "work" (the closing-quote carousel on /portofoliu —
// see ClosingQuoteCarousel). `placement` only matters when creating (an
// existing testimonial's placement never changes).
export async function saveTestimonial(
  _prevState: TestimonialFormState,
  formData: FormData,
): Promise<TestimonialFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("testimonials");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = TestimonialSchema.safeParse({
    text: formData.get("text"),
    author: formData.get("author"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Completează toate câmpurile." };
  }

  const id = formData.get("id");
  let saved: { id: string; text: string; author: string };
  if (typeof id === "string" && id) {
    await updateTestimonial(id, parsed.data);
    saved = { id, ...parsed.data };
  } else {
    const placementParsed = PlacementSchema.safeParse(formData.get("placement"));
    const placement = placementParsed.success ? placementParsed.data : "home";
    const created = await createTestimonial(placement, parsed.data);
    saved = { id: created._id.toString(), text: created.text, author: created.author };
  }

  revalidateTestimonialPaths();
  return { status: "success", saved };
}

export async function deleteTestimonial(id: string) {
  await requireAdmin();
  await enforceAdminRateLimit();
  await deleteTestimonialById(id);
  revalidateTestimonialPaths();
}

export async function reorderTestimonials(orderedIds: string[]) {
  await requireAdmin();
  await enforceAdminRateLimit();
  await reorderTestimonialsDb(orderedIds);
  revalidateTestimonialPaths();
}
