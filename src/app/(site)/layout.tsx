import { getLang } from "@/lib/i18n/get-lang";
import { SiteNav } from "@/components/nav/site-nav";
import { SiteFooter } from "@/components/footer/site-footer";
import { CustomCursor } from "@/components/cursor/custom-cursor";
import { WhatsAppButton } from "@/components/whatsapp/whatsapp-button";
import { JsonLd } from "@/components/seo/json-ld";
import { PHOTOGRAPHER_PORTRAIT } from "@/lib/db/fixed-photos";
import { getSiteUrl } from "@/lib/site-url";

const BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Alexandru Ciobanu Fotografie",
  image: PHOTOGRAPHER_PORTRAIT.secureUrl,
  url: getSiteUrl(),
  telephone: "+40736864192",
  email: "alexandruciobanuphotography@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tămășeni",
    addressRegion: "Neamț",
    addressCountry: "RO",
  },
  areaServed: "RO",
  sameAs: [
    "https://www.instagram.com/alexandruciobanuphotography/",
    "https://www.facebook.com/alexandruciobanuphotography",
  ],
};

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <div className="contents site-cursor-active">
      <JsonLd id="business-jsonld" data={BUSINESS_JSON_LD} />
      <SiteNav lang={lang} />
      <main className="flex-1">{children}</main>
      <SiteFooter lang={lang} />
      <WhatsAppButton />
      <CustomCursor />
    </div>
  );
}
