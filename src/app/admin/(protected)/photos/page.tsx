import { getAllPhotosBySlot } from "@/lib/db/photos";
import { PhotosManager } from "./photos-manager";

export default async function AdminPhotosPage() {
  const bySlot = await getAllPhotosBySlot();
  return <PhotosManager bySlot={bySlot} />;
}
