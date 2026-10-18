import type { Metadata } from "next";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";
import { ContactForm } from "@/components/contact/contact-form";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const editable = await getEditableContent();
  return buildPageMetadata({
    path: "/contact",
    title: content.nav.contact,
    description: editable.contact.intro,
  });
}

export default async function ContactPage() {
  const editable = await getEditableContent();
  const t = editable.contact;
  const business = editable.business;

  return (
    <section className="flex min-h-screen items-center px-6 pt-20 pb-16 lg:px-10 lg:pt-24 lg:pb-20">
      <div className="mx-auto grid w-full max-w-300 grid-cols-1 gap-10 lg:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] lg:gap-16">
        <div className="flex flex-col gap-8">
          <h1
            className="m-0 font-script"
            style={{
              fontSize: "clamp(38px,4.6vw,64px)",
              fontWeight: 400,
              lineHeight: 1.15,
              letterSpacing: "0",
              textWrap: "balance",
            }}
          >
            {t.title}
          </h1>
          <p className="m-0 max-w-[40ch] text-lg lg:text-base leading-[1.8] font-light text-muted">
            {t.intro}
          </p>
          <div className="mt-2 flex flex-col gap-4.5">
            <a
              href={`mailto:${business.email}`}
              className="self-start border-b border-border4 pb-2 text-lg font-light"
            >
              {business.email}
            </a>
            <a
              href={`tel:${business.phoneE164}`}
              className="self-start border-b border-border4 pb-2 text-lg font-light"
            >
              {business.phoneDisplay}
            </a>
            <span className="text-xs tracking-[0.2em] text-muted uppercase">
              {editable.footer.address}
            </span>
          </div>
        </div>

        <ContactForm labels={content.contact} />
      </div>
    </section>
  );
}
