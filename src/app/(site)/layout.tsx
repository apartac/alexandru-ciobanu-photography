import { SiteNav } from "@/components/nav/site-nav";
import { SiteFooter } from "@/components/footer/site-footer";
import { CustomCursor } from "@/components/cursor/custom-cursor";
import { WhatsAppButton } from "@/components/whatsapp/whatsapp-button";
import { JsonLd } from "@/components/seo/json-ld";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { PHOTOGRAPHER_PORTRAIT } from "@/lib/db/fixed-photos";
import { getSiteUrl } from "@/lib/site-url";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { business: editableBusiness } = await getEditableContent();
  const business = content.business;

  const businessJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: business.name,
    image: PHOTOGRAPHER_PORTRAIT.secureUrl,
    url: getSiteUrl(),
    telephone: editableBusiness.phoneE164,
    email: editableBusiness.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: business.addressLocality,
      addressRegion: business.addressRegion,
      addressCountry: business.addressCountry,
    },
    areaServed: "RO",
    sameAs: business.socialLinks.map((link) => link.url),
  };

  return (
    <div className="contents font-serif site-cursor-active">
      <JsonLd id="business-jsonld" data={businessJsonLd} />
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppButton phoneE164={editableBusiness.phoneE164} />
      <CustomCursor />
    </div>
  );
}
