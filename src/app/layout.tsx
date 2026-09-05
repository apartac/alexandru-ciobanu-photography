import type { Metadata } from "next";
import { Roboto, Dancing_Script, Cormorant_Garamond } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { getLang } from "@/lib/i18n/get-lang";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPhotoPool } from "@/lib/db/photos";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "latin-ext"],
  weight: ["200", "300", "400", "500"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin"],
  weight: ["500", "700"],
});

// Used for the recurring page-title flourish on non-home hero sections
// (Despre/Portofoliu/Foto/Foto Video/Jurnal) — an elegant editorial serif
// in place of the cursive script, closer to the site's documentary/honest
// tone than a decorative handwriting font.
const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const dict = getDictionary(lang);
  const pool = await getPhotoPool();
  const fallbackImage = pool[0];

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default:
        lang === "ro"
          ? "Alexandru Ciobanu — Fotografie de eveniment"
          : "Alexandru Ciobanu — Event Photography",
      template: "%s — Alexandru Ciobanu",
    },
    description: dict.seo.siteDescription,
    robots: { index: true, follow: true },
    openGraph: {
      siteName: "Alexandru Ciobanu",
      locale: lang === "ro" ? "ro_RO" : "en_US",
      type: "website",
      images: fallbackImage
        ? [
            {
              url: fallbackImage.secureUrl,
              width: fallbackImage.width,
              height: fallbackImage.height,
              alt: dict.seo.altFallback,
            },
          ]
        : undefined,
    },
  };
}

// Runs before paint so the stored theme (or system preference) applies with
// no flash; the language toggle doesn't need this treatment since it's a
// cookie read on the server (see src/lib/i18n/get-lang.ts). Only the public
// site (src/app/(site)) reads --bg/--fg etc. off data-theme — admin pages
// use plain Tailwind neutrals and are unaffected by it either way.
const NO_FLASH_THEME_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    var theme = stored === "light" || stored === "dark"
      ? stored
      : (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <html
      lang={lang}
      className={`${roboto.variable} ${dancingScript.variable} ${cormorantGaramond.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <Script id="theme-init" strategy="beforeInteractive">
          {NO_FLASH_THEME_SCRIPT}
        </Script>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
