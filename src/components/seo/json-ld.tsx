import { buildJsonLdScript } from "@/lib/seo/json-ld";

// Plain <script>, not next/script — JSON-LD is structured data, not
// executable code (Next's own recommendation).
export function JsonLd({ id, data }: { id: string; data: object }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: buildJsonLdScript(data) }}
    />
  );
}
