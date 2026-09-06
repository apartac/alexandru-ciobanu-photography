import type { Metadata } from "next";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ContactForm } from "@/components/contact/contact-form";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  return buildPageMetadata({
    lang,
    path: "/contact",
    title: dict.nav.contact,
    description: dict.contact.intro,
  });
}

export default async function ContactPage() {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const t = dict.contact;

  return (
    <section className="flex min-h-screen items-center px-6 pt-30 pb-20 lg:px-10 lg:pt-37.5 lg:pb-30">
      <div className="mx-auto grid w-full max-w-300 grid-cols-1 gap-12 lg:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] lg:gap-20">
        <div className="flex flex-col gap-8">
          <h1
            className="m-0 font-extralight"
            style={{
              fontSize: "clamp(30px,3.6vw,52px)",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              textWrap: "balance",
            }}
          >
            {t.title}
          </h1>
          <p className="m-0 max-w-[40ch] text-base leading-[1.8] font-light text-muted">
            {t.intro}
          </p>
          <div className="mt-2 flex flex-col gap-4.5">
            <a
              href="mailto:alexandruciobanuphotography@gmail.com"
              className="self-start border-b border-border4 pb-2 text-lg font-light"
            >
              alexandruciobanuphotography@gmail.com
            </a>
            <a
              href="tel:+40736864192"
              className="self-start border-b border-border4 pb-2 text-lg font-light"
            >
              +40 736 864 192
            </a>
            <span className="text-xs tracking-[0.2em] text-muted uppercase">
              {dict.footer.address}
            </span>
          </div>
        </div>

        <ContactForm labels={t} />
      </div>
    </section>
  );
}
