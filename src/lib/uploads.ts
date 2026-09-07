import cloudinary from "@/lib/cloudinary";
import type { Photo } from "@/lib/db/models";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export class UploadError extends Error {}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return String(err);
}

export async function uploadImageFile(file: File, folder: string): Promise<Photo> {
  if (!file.type.startsWith("image/")) {
    throw new UploadError("Fișierul trebuie să fie o imagine.");
  }
  if (file.size === 0) {
    throw new UploadError("Fișierul este gol.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new UploadError("Imaginea depășește 10MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

  let result;
  try {
    result = await cloudinary.uploader.upload(dataUri, { folder });
  } catch (err) {
    // Cloudinary throws a plain object (not an Error subclass we control),
    // e.g. { message: "cloud_name is disabled", http_code: 401 } — surface
    // it as a form error instead of an uncaught exception that crashes the
    // admin page.
    throw new UploadError(`Încărcarea în Cloudinary a eșuat: ${errorMessage(err)}`);
  }

  return {
    publicId: result.public_id,
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
  };
}

// Best-effort cleanup, never blocking: the Mongo write that stops
// referencing an image is what actually controls the site (removing it from
// a gallery, replacing an article's cover, deleting the record entirely) —
// a Cloudinary failure here just leaves an orphaned file in storage rather
// than turning a routine admin action into a broken page.
export async function deleteImageFile(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error(`Failed to delete Cloudinary asset "${publicId}": ${errorMessage(err)}`);
  }
}
