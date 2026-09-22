"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { updateEditableContent } from "@/lib/db/editable-content";
import { EditableContentSchema } from "@/lib/validation/editable-content";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface EditableContentFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function saveEditableContent(
  _prevState: EditableContentFormState,
  formData: FormData,
): Promise<EditableContentFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("content");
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

  const parsed = EditableContentSchema.safeParse(json);
  if (!parsed.success) {
    return { status: "error", message: "Verifică datele introduse." };
  }

  await updateEditableContent(parsed.data);

  // This content is read by the shared (site) layout (nav/footer) and every
  // public page beneath it — revalidating "/" as a layout purges all of it
  // in one call rather than listing each route individually.
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  return { status: "success" };
}
