import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/get-lang";

const NAV_LINKS = [
  { href: "/portofoliu", key: "portfolio" },
  { href: "/despre", key: "about" },
  { href: "/foto", key: "photo" },
  { href: "/foto-video", key: "photoVideo" },
  { href: "/jurnal", key: "journal" },
] as const;

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/alexandruciobanuphotography/" },
  { label: "Facebook", href: "https://www.facebook.com/alexandruciobanuphotography" },
];

export function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const nav = dict.nav;
  const t = dict.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg px-6 pt-24 lg:px-10 lg:pt-32">
      <div className="grid grid-cols-1 gap-16 pb-20 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-5">
          {/* Doubles as the site's only entry point to /admin — no visible
              "Admin" link elsewhere in the footer, by design. */}
          <Link
            href="/admin"
            className="m-0 font-extralight"
            style={{ fontSize: "clamp(28px,3vw,40px)", letterSpacing: "-0.02em" }}
          >
            {nav.logoTitle}
          </Link>
          <p className="max-w-[30ch] text-base leading-[1.7] font-light text-muted">
            {t.tagline}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <span className="eyebrow text-muted">{t.navigate}</span>
          {NAV_LINKS.map(({ href, key }) => (
            <Link key={href} href={href} className="text-base font-light">
              {nav[key]}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <span className="eyebrow text-muted">{t.contact}</span>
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
          <span className="text-xs tracking-[0.2em] text-muted uppercase">{t.address}</span>
        </div>

        <div className="flex flex-col gap-4">
          <span className="eyebrow text-muted">{t.follow}</span>
          {SOCIAL_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base font-light"
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-7">
        <span className="eyebrow text-muted">
          © {year} {nav.logoTitle}
        </span>
        <div className="flex items-center gap-6">
          <Link href="/contact" className="eyebrow">
            {nav.contact}
          </Link>
        </div>
      </div>
    </footer>
  );
}
