"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { Photo } from "@/lib/db/models";
import {
  createGallery,
  updateGallery,
  deleteGalleryById,
  addGalleryImages as addGalleryImagesDb,
  removeGalleryImage as removeGalleryImageDb,
  setGalleryCoverImage,
} from "@/lib/db/galleries";
import { uploadImageFile, UploadError } from "@/lib/uploads";
import { GallerySchema } from "@/lib/validation/gallery";

export interface GalleryFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

function revalidateGalleryPaths() {
  revalidatePath("/admin/galleries");
  revalidatePath("/portofoliu");
  revalidatePath("/");
}

export async function saveGallery(
  _prevState: GalleryFormState,
  formData: FormData,
): Promise<GalleryFormState> {
  await requireAdmin();

  const parsed = GallerySchema.safeParse({
    titleRo: formData.get("titleRo"),
    titleEn: formData.get("titleEn"),
    categoryRo: formData.get("categoryRo"),
    categoryEn: formData.get("categoryEn"),
    location: formData.get("location"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Completează toate câmpurile." };
  }

  const input = {
    title: { ro: parsed.data.titleRo, en: parsed.data.titleEn },
    category: { ro: parsed.data.categoryRo, en: parsed.data.categoryEn },
    location: parsed.data.location,
  };

  // New images (edit view only — creating a gallery is fields-only) are
  // uploaded to Cloudinary here, inside the same action as the rest of the
  // fields, so nothing hits Cloudinary until this single Salvează click —
  // picking files in the form has no network effect on its own.
  const newImageFiles = formData
    .getAll("newImages")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      await updateGallery(id, input);
      if (newImageFiles.length > 0) {
        // Sequential, not Promise.all: uploads one at a time instead of
        // opening a burst of parallel connections to Cloudinary for a
        // multi-photo batch.
        const photos: Photo[] = [];
        for (const file of newImageFiles) {
          photos.push(await uploadImageFile(file, "galleries"));
        }
        await addGalleryImagesDb(id, photos);
      }
    } else {
      await createGallery(input);
    }
  } catch (err) {
    if (err instanceof UploadError) return { status: "error", message: err.message };
    throw err;
  }

  revalidateGalleryPaths();
  return { status: "success" };
}

export async function deleteGallery(id: string) {
  await requireAdmin();
  await deleteGalleryById(id);
  revalidateGalleryPaths();
}

export async function removeGalleryImage(galleryId: string, publicId: string) {
  await requireAdmin();
  await removeGalleryImageDb(galleryId, publicId);
  revalidateGalleryPaths();
}

export async function setGalleryCover(galleryId: string, publicId: string) {
  await requireAdmin();
  await setGalleryCoverImage(galleryId, publicId);
  revalidateGalleryPaths();
}
