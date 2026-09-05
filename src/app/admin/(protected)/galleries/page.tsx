import { getGalleries } from "@/lib/db/galleries";
import { GalleryManager, type ClientGallery } from "./gallery-manager";

export default async function AdminGalleriesPage() {
  const galleries = await getGalleries();

  const items: ClientGallery[] = galleries.map((gallery) => ({
    id: gallery._id.toString(),
    titleRo: gallery.title.ro,
    titleEn: gallery.title.en,
    categoryRo: gallery.category.ro,
    categoryEn: gallery.category.en,
    location: gallery.location,
    images: gallery.images.map((image) => ({
      publicId: image.publicId,
      secureUrl: image.secureUrl,
    })),
  }));

  return <GalleryManager galleries={items} />;
}
