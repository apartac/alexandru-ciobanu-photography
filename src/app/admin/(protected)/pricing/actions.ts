"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { replacePricingCategory } from "@/lib/db/pricing";
import { setPricingYear } from "@/lib/db/settings";
import { PricingCategoryMatrixSchema } from "@/lib/validation/pricing";
import { PricingYearSchema } from "@/lib/validation/settings";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface PricingMatrixFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function savePricingCategory(
  _prevState: PricingMatrixFormState,
  formData: FormData,
): Promise<PricingMatrixFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("pricing");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const raw = formData.get("payload");
  if (typeof raw !== "string") {
    return { status: "error", message: "Date lipsă." };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { status: "error", message: "Date invalide." };
  }

  const parsed = PricingCategoryMatrixSchema.safeParse(json);
  if (!parsed.success) {
    return { status: "error", message: "Verifică datele introduse." };
  }

  await replacePricingCategory(parsed.data);

  revalidatePath("/admin/pricing");
  revalidatePath("/foto");
  revalidatePath("/foto-video");
  return { status: "success" };
}

export interface PricingYearFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function savePricingYear(
  _prevState: PricingYearFormState,
  formData: FormData,
): Promise<PricingYearFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("pricing");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = PricingYearSchema.safeParse({ pricingYear: formData.get("pricingYear") });
  if (!parsed.success) {
    return { status: "error", message: "An invalid." };
  }

  await setPricingYear(parsed.data.pricingYear);

  revalidatePath("/admin/pricing");
  revalidatePath("/foto");
  revalidatePath("/foto-video");
  return { status: "success" };
}
