import Link from "next/link";
import { content } from "@/lib/content";
import { getEditableContent } from "@/lib/db/editable-content";

const NAV_LINKS = [
  { href: "/portofoliu", key: "portfolio" },
  { href: "/despre", key: "about" },
  { href: "/foto", key: "photo" },
  { href: "/foto-video", key: "photoVideo" },
  { href: "/jurnal", key: "journal" },
] as const;

export async function SiteFooter() {
  const editable = await getEditableContent();
  const nav = content.nav;
  const t = content.footer;
  const business = content.business;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg px-6 pt-16 lg:px-10 lg:pt-20">
      <div className="grid grid-cols-1 gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-12">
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
          <p className="max-w-[30ch] text-lg lg:text-base leading-[1.7] font-light text-muted">
            {editable.footer.tagline}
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
            href={`mailto:${editable.business.email}`}
            className="self-start border-b border-border4 pb-2 text-lg font-light"
          >
            {editable.business.email}
          </a>
          <a
            href={`tel:${editable.business.phoneE164}`}
            className="self-start border-b border-border4 pb-2 text-lg font-light"
          >
            {editable.business.phoneDisplay}
          </a>
          <span className="text-xs tracking-[0.2em] text-muted uppercase">{editable.footer.address}</span>
        </div>

        <div className="flex flex-col gap-4">
          <span className="eyebrow text-muted">{t.follow}</span>
          {business.socialLinks.map(({ label, url }) => (
            <a
              key={label}
              href={url}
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
