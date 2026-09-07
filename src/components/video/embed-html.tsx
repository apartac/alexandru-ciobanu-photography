"use client";

import { useEffect, useRef } from "react";

// VidFlow's "Embed on Website" snippets may include a <script> tag (not just
// an iframe) — setting innerHTML never executes <script> tags for security
// reasons, so any script has to be recreated as a real element and swapped
// in for the inert one to actually run.
export function EmbedHtml({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = html;
    container.querySelectorAll("script").forEach((inertScript) => {
      const script = document.createElement("script");
      for (const attr of Array.from(inertScript.attributes)) {
        script.setAttribute(attr.name, attr.value);
      }
      script.text = inertScript.textContent ?? "";
      inertScript.replaceWith(script);
    });
  }, [html]);

  return <div ref={containerRef} className="w-full" />;
}
