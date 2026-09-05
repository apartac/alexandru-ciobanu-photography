import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/get-lang";
import { MobileMenuToggle } from "./mobile-menu-toggle";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";

const LEFT_LINKS = [
  { href: "/", key: "home" },
  { href: "/portofoliu", key: "portfolio" },
  { href: "/despre", key: "about" },
] as const;

const RIGHT_LINKS = [
  { href: "/foto", key: "photo" },
  { href: "/foto-video", key: "photoVideo" },
  { href: "/jurnal", key: "journal" },
  { href: "/contact", key: "contact" },
] as const;

export function SiteNav({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).nav;

  return (
    <nav className="fixed inset-x-0 top-0 z-100 grid grid-cols-1 items-center gap-6 bg-linear-to-b from-bg/85 to-bg/0 px-6 py-5.5 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
      <div className="hidden items-center justify-end gap-[22px] lg:flex">
        {LEFT_LINKS.map(({ href, key }) => (
          <Link key={href} href={href} className="eyebrow">
            {t[key]}
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="flex flex-col items-start justify-self-start gap-[3px] lg:items-center lg:justify-self-center"
      >
        <span className="text-[15px] font-normal tracking-[0.22em] whitespace-nowrap uppercase">
          {t.logoTitle}
        </span>
        <span className="text-[9.5px] font-normal tracking-[0.3em] text-muted uppercase">
          {t.logoSubtitle}
        </span>
      </Link>

      <div className="hidden items-center justify-between gap-[30px] lg:flex">
        <div className="flex items-center justify-start gap-[22px]">
          {RIGHT_LINKS.map(({ href, key }) => (
            <Link key={href} href={href} className="eyebrow">
              {t[key]}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-[14px]">
          <LanguageToggle lang={lang} label={t.toggleLanguage} />
          <ThemeToggle label={t.toggleTheme} />
        </div>
      </div>

      <MobileMenuToggle menuLabel={t.menu}>
        <div className="h-[78px] shrink-0" />
        <div className="flex flex-col gap-[30px] px-6 pt-24">
          {[...LEFT_LINKS, ...RIGHT_LINKS].map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              className="text-[26px] font-extralight tracking-[-0.01em]"
            >
              {t[key]}
            </Link>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-[22px] px-6 pb-6">
          <LanguageToggle lang={lang} label={t.toggleLanguage} bordered />
          <ThemeToggle label={t.toggleTheme} bordered />
        </div>
      </MobileMenuToggle>
    </nav>
  );
}
