import { getGalleries } from "@/lib/db/galleries";
import { GalleryManager, type ClientGallery } from "./gallery-manager";

export default async function AdminGalleriesPage() {
  const galleries = await getGalleries();

  const items: ClientGallery[] = galleries.map((gallery) => ({
    id: gallery._id.toString(),
    title: gallery.title,
    category: gallery.category,
    location: gallery.location,
    images: gallery.images.map((image) => ({
      publicId: image.publicId,
      secureUrl: image.secureUrl,
    })),
  }));

  return <GalleryManager galleries={items} />;
}
