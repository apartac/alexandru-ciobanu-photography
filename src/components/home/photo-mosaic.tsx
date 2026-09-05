import Image from "next/image";
import { getHeightVariant, type HeightVariant } from "@/lib/masonry";
import type { Photo } from "@/lib/db/models";

const HEIGHT_CLASSES: Record<HeightVariant, string> = {
  short: "h-32 sm:h-40 lg:h-70",
  base: "h-36 sm:h-44 lg:h-80",
  tall: "h-40 sm:h-48 lg:h-90",
};

export function PhotoMosaic({ photos, alt }: { photos: Photo[]; alt: string }) {
  return (
    <div className="columns-2 gap-1 sm:columns-3 lg:columns-4">
      {photos.map((photo, i) => (
        <div
          key={photo.publicId}
          className={`mb-1 overflow-hidden break-inside-avoid ${HEIGHT_CLASSES[getHeightVariant(i)]}`}
        >
          <Image
            src={photo.secureUrl}
            alt={alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="h-full w-full object-cover transition-transform duration-500 ease-out pointer-fine:hover:scale-[1.06]"
          />
        </div>
      ))}
    </div>
  );
}
