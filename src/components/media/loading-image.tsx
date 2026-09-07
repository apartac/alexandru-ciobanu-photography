"use client";

import { useState, type ComponentProps } from "react";
import Image from "next/image";
import { LoadingIcon } from "./loading-icon";

// Drop-in replacement for next/image: shows the spinning aperture mark over
// an opaque placeholder until the image itself fires `onLoad`. Renders no
// wrapper of its own — the Image (whether `fill` or explicit width/height)
// and the spinner overlay are siblings, so the nearest positioned ancestor
// already at each call site (the div/button that normally sizes the image)
// is what the spinner's `absolute inset-0` fills; that ancestor just needs
// `position: relative` (or already has it, e.g. every `fill` usage's own
// wrapper).
export function LoadingImage({
  alt,
  placeholderClassName = "bg-bg2 text-muted",
  ...props
}: ComponentProps<typeof Image> & { placeholderClassName?: string }) {
  // Tracks *which* src has finished loading, rather than a plain boolean —
  // a caller can swap `src` on an already-mounted LoadingImage (the
  // lightbox reuses one instance while stepping through photos), and this
  // makes the spinner reappear for the new image instead of staying
  // "loaded" from the previous one.
  const [loadedSrc, setLoadedSrc] = useState<typeof props.src | null>(null);
  const loaded = loadedSrc === props.src;

  return (
    <>
      <Image
        {...props}
        alt={alt}
        onLoad={(e) => {
          setLoadedSrc(props.src);
          props.onLoad?.(e);
        }}
      />
      {!loaded && (
        <div
          className={`absolute inset-0 flex items-center justify-center ${placeholderClassName}`}
          aria-hidden="true"
        >
          <LoadingIcon />
        </div>
      )}
    </>
  );
}
