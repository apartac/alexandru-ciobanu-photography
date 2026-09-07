"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { SLOT_MAX_PHOTOS, type Photo, type PhotoSlot } from "@/lib/db/models";
import {
  appendSlotPhotos,
  deletePhotoById,
  getSlotPhotos,
  reorderSlotPhotos,
  type AdminPhoto,
} from "@/lib/db/photos";
import { uploadImageFile, deleteImageFile, UploadError } from "@/lib/uploads";
import { AddSlotPhotosSchema, ReorderSlotPhotosSchema } from "@/lib/validation/photos";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface PhotosFormState {
  status: "idle" | "success" | "error";
  message?: string;
  added?: AdminPhoto[]; // present on success — the manager appends these to
  // its local state directly instead of refetching the whole page.
}

// Every page that reads from the pool — kept as one list so an admin edit
// anywhere in /admin/photos reliably shows up on the public site right away.
const PHOTO_PATHS = [
  "/admin/photos",
  "/",
  "/despre",
  "/foto",
  "/foto-video",
  "/jurnal",
  "/portofoliu",
  "/portofoliu-video",
];

function revalidatePhotoPaths() {
  for (const path of PHOTO_PATHS) revalidatePath(path);
}

async function enforceAdminRateLimit(): Promise<void> {
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("photos");
  if (!allowed) throw new Error(`Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.`);
}

export async function addSlotPhotos(
  _prevState: PhotosFormState,
  formData: FormData,
): Promise<PhotosFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("photos");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = AddSlotPhotosSchema.safeParse({ slot: formData.get("slot") });
  if (!parsed.success) return { status: "error", message: "Grup necunoscut." };
  const { slot } = parsed.data;

  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { status: "error", message: "Alege cel puțin o fotografie." };

  const max = SLOT_MAX_PHOTOS[slot];
  if (max !== undefined) {
    const existing = await getSlotPhotos(slot);
    if (existing.length + files.length > max) {
      return {
        status: "error",
        message: "Acest grup are un număr maxim de fotografii — șterge una existentă întâi.",
      };
    }
  }

  // Sequential, not Promise.all — matches saveGallery's own upload loop:
  // one connection to Cloudinary at a time rather than a burst for a
  // multi-photo batch. All-or-nothing: nothing is written to Mongo unless
  // every file in the batch uploaded successfully.
  const photos: Photo[] = [];
  try {
    for (const file of files) photos.push(await uploadImageFile(file, "photos"));
  } catch (err) {
    if (err instanceof UploadError) return { status: "error", message: err.message };
    throw err;
  }

  const added = await appendSlotPhotos(slot, photos);
  revalidatePhotoPaths();
  return { status: "success", added };
}

export async function deleteSlotPhoto(id: string): Promise<void> {
  await requireAdmin();
  await enforceAdminRateLimit();
  const photo = await deletePhotoById(id);
  if (photo) await deleteImageFile(photo.publicId);
  revalidatePhotoPaths();
}

export async function reorderSlot(slot: PhotoSlot, orderedIds: string[]): Promise<void> {
  await requireAdmin();
  await enforceAdminRateLimit();
  const parsed = ReorderSlotPhotosSchema.safeParse({ slot, orderedIds });
  if (!parsed.success) throw new Error("Date invalide.");
  await reorderSlotPhotos(parsed.data.slot, parsed.data.orderedIds);
  revalidatePhotoPaths();
}
