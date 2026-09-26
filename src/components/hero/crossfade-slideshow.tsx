"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Photo } from "@/lib/db/models";
import { LoadingImage } from "@/components/media/loading-image";

export function CrossfadeSlideshow({
  images,
  alt,
  children,
  intervalMs = 5200,
}: {
  images: Photo[];
  alt: string;
  children?: ReactNode;
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      intervalMs,
    );
    return () => clearInterval(id);
  }, [images.length, intervalMs]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {images.map((image, i) => (
        <div
          key={image.publicId}
          className="absolute inset-0 transition-opacity duration-1800 ease-in-out"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <LoadingImage
            src={image.secureUrl}
            alt={alt}
            fill
            sizes="100vw"
            className="object-cover object-top lg:object-center"
            preload={i === 0}
          />
        </div>
      ))}
      {children}
    </div>
  );
}
