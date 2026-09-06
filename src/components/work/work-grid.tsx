import Image from "next/image";
import Link from "next/link";
import type { Gallery } from "@/lib/db/models";
import type { Lang } from "@/lib/i18n/get-lang";
import { buildGalleryImageAlt } from "@/lib/seo/alt-text";

export function WorkGrid({ galleries, lang }: { galleries: Gallery[]; lang: Lang }) {
  return (
    <div className="grid grid-cols-2 gap-x-7 gap-y-10 lg:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
      {galleries.map((gallery) => {
        const cover = gallery.images[0];
        const meta = `${gallery.category[lang]} · ${gallery.location}`;
        return (
          <Link
            key={gallery._id.toString()}
            href={`/portofoliu/${gallery.slug}`}
            className="flex flex-col gap-3.5"
          >
            <div className="relative h-[32vh] min-h-40 overflow-hidden lg:h-[64vh] lg:min-h-95">
              {cover && (
                <Image
                  src={cover.secureUrl}
                  alt={buildGalleryImageAlt(gallery, lang)}
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="object-contain transition-transform duration-500 ease-out pointer-fine:hover:scale-[1.04]"
                />
              )}
              <div className="pointer-events-none absolute bottom-5 left-5">
                <span className="eyebrow text-[oklch(0.985_0_0)]">{meta}</span>
              </div>
            </div>
            <span className="text-center text-xl font-light">
              {gallery.title[lang]}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
