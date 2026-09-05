"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createPricingPackage,
  updatePricingPackage,
  deletePricingPackageById,
} from "@/lib/db/pricing";
import { PricingPackageSchema, parseFeaturesText } from "@/lib/validation/pricing";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface PricingFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function savePricingPackage(
  _prevState: PricingFormState,
  formData: FormData,
): Promise<PricingFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("pricing");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = PricingPackageSchema.safeParse({
    category: formData.get("category"),
    name: formData.get("name"),
    description: formData.get("description"),
    featuresText: formData.get("featuresText"),
    price: formData.get("price"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Completează toate câmpurile." };
  }

  const input = {
    category: parsed.data.category,
    name: parsed.data.name,
    description: parsed.data.description,
    features: parseFeaturesText(parsed.data.featuresText),
    featured: formData.get("featured") === "on",
    price: parsed.data.price,
    showPrice: formData.get("showPrice") === "on",
  };

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    await updatePricingPackage(id, input);
  } else {
    await createPricingPackage(input);
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/foto");
  revalidatePath("/foto-video");
  return { status: "success" };
}

export async function deletePricingPackage(id: string) {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("pricing");
  if (!allowed) throw new Error(`Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.`);
  await deletePricingPackageById(id);
  revalidatePath("/admin/pricing");
  revalidatePath("/foto");
  revalidatePath("/foto-video");
}
