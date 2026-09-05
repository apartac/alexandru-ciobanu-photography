import { getLang } from "@/lib/i18n/get-lang";
import { SiteNav } from "@/components/nav/site-nav";
import { SiteFooter } from "@/components/footer/site-footer";
import { CustomCursor } from "@/components/cursor/custom-cursor";
import { JsonLd } from "@/components/seo/json-ld";
import { PHOTOGRAPHER_PORTRAIT } from "@/lib/db/fixed-photos";
import { getSiteUrl } from "@/lib/site-url";

// Placeholder telephone/email — same placeholders already public on
// /contact and the footer; update everywhere at once before launch.
const BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Alexandru Ciobanu Fotografie",
  image: PHOTOGRAPHER_PORTRAIT.secureUrl,
  url: getSiteUrl(),
  telephone: "+40700000000",
  email: "contact@alexandruciobanu.ro",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tămășeni",
    addressRegion: "Neamț",
    addressCountry: "RO",
  },
  areaServed: "RO",
};

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <div className="contents site-cursor-active">
      <JsonLd id="business-jsonld" data={BUSINESS_JSON_LD} />
      <SiteNav lang={lang} />
      <main className="flex-1">{children}</main>
      <SiteFooter lang={lang} />
      <CustomCursor />
    </div>
  );
}
