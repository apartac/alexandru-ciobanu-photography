"use client";

import { useEffect, useRef, useState } from "react";
import { LoadingIcon } from "@/components/media/loading-icon";

// A pasted embed often ships a fixed pixel width/height (e.g. YouTube's
// default width="560" height="315") — CSS stretching only the width to fit
// a narrow screen then leaves the height pinned to that original pixel
// value, so the video doesn't scale and its own control bar gets clipped at
// the bottom. Stripping the attributes and absolutely-filling the
// responsive aspect-ratio wrapper (see VideoGrid) fixes the width side of
// that, but the wrapper still needs to be the RIGHT shape for this specific
// video — VideoGrid's wrapper only sets a generic 16:9 default, which is too
// short for a vertically-filmed video (its own control bar ends up clipped
// again, just from the wrapper being too short this time). So before the
// original width/height are stripped, read them to work out this video's
// real aspect ratio and apply it to the wrapper directly — every card ends
// up exactly as tall as its own video needs, instead of one fixed ratio
// forced on every video regardless of orientation.
function makeIframeResponsive(iframe: HTMLIFrameElement) {
  const width = parseFloat(iframe.getAttribute("width") ?? "");
  const height = parseFloat(iframe.getAttribute("height") ?? "");
  const wrapper = iframe.closest<HTMLElement>("[data-video-card]");
  if (wrapper && width > 0 && height > 0) {
    wrapper.style.aspectRatio = `${width} / ${height}`;
  }

  iframe.removeAttribute("width");
  iframe.removeAttribute("height");
  iframe.style.position = "absolute";
  iframe.style.inset = "0";
  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.border = "0";
}

// Falls back to hiding the spinner even if an iframe's `load` event never
// fires for some reason — a stuck spinner reads worse than an empty embed.
const LOADING_FALLBACK_MS = 8000;

// VidFlow's "Embed on Website" snippets may include a <script> tag (not just
// an iframe) — setting innerHTML never executes <script> tags for security
// reasons, so any script has to be recreated as a real element and swapped
// in for the inert one to actually run.
export function EmbedHtml({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Each VideoGrid item mounts its own EmbedHtml (keyed by video id in
    // video-grid.tsx), so this effect only ever runs once per instance —
    // `loading` starts true via useState and this just reacts to the
    // iframe's own load event from there, no reset needed here.
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = html;

    const wiredIframes = new WeakSet<HTMLIFrameElement>();
    function wireIframe(iframe: HTMLIFrameElement) {
      makeIframeResponsive(iframe);
      if (wiredIframes.has(iframe)) return;
      wiredIframes.add(iframe);
      iframe.addEventListener("load", () => setLoading(false), { once: true });
    }

    container.querySelectorAll("iframe").forEach(wireIframe);

    // A script-based embed (e.g. VidFlow's own widget) may inject its
    // iframe asynchronously after the script below runs, missing the
    // querySelectorAll pass above — catch that case too.
    const observer = new MutationObserver(() => {
      container.querySelectorAll("iframe").forEach(wireIframe);
    });
    observer.observe(container, { childList: true, subtree: true });

    container.querySelectorAll("script").forEach((inertScript) => {
      const script = document.createElement("script");
      for (const attr of Array.from(inertScript.attributes)) {
        script.setAttribute(attr.name, attr.value);
      }
      script.text = inertScript.textContent ?? "";
      inertScript.replaceWith(script);
    });

    const fallback = window.setTimeout(() => setLoading(false), LOADING_FALLBACK_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [html]);

  return (
    <>
      <div ref={containerRef} className="absolute inset-0" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-bg2 text-muted" aria-hidden="true">
          <LoadingIcon />
        </div>
      )}
    </>
  );
}
