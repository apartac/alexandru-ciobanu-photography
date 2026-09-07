"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createVideoItem,
  updateVideoItem,
  deleteVideoItemById,
  reorderVideoItems as reorderVideoItemsDb,
} from "@/lib/db/video-items";
import { VideoItemSchema } from "@/lib/validation/video-item";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface VideoItemFormState {
  status: "idle" | "success" | "error";
  message?: string;
  saved?: { id: string; title: string; embedCode: string };
}

function revalidateVideoPortfolioPaths() {
  revalidatePath("/admin/video-portfolio");
  revalidatePath("/portofoliu-video");
}

async function enforceAdminRateLimit(): Promise<void> {
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("video-portfolio");
  if (!allowed) throw new Error(`Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.`);
}

export async function saveVideoItem(
  _prevState: VideoItemFormState,
  formData: FormData,
): Promise<VideoItemFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("video-portfolio");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = VideoItemSchema.safeParse({
    title: formData.get("title"),
    embedCode: formData.get("embedCode"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Completează toate câmpurile." };
  }

  const id = formData.get("id");
  let saved: { id: string; title: string; embedCode: string };
  if (typeof id === "string" && id) {
    await updateVideoItem(id, parsed.data);
    saved = { id, ...parsed.data };
  } else {
    const created = await createVideoItem(parsed.data);
    saved = { id: created._id.toString(), title: created.title, embedCode: created.embedCode };
  }

  revalidateVideoPortfolioPaths();
  return { status: "success", saved };
}

export async function deleteVideoItem(id: string) {
  await requireAdmin();
  await enforceAdminRateLimit();
  await deleteVideoItemById(id);
  revalidateVideoPortfolioPaths();
}

export async function reorderVideoItems(orderedIds: string[]) {
  await requireAdmin();
  await enforceAdminRateLimit();
  await reorderVideoItemsDb(orderedIds);
  revalidateVideoPortfolioPaths();
}
