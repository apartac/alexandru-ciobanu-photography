import type { Metadata } from "next";
import { Roboto, Imperial_Script, Newsreader } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { content } from "@/lib/content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "latin-ext"],
  weight: ["200", "300", "400", "500"],
});

// A formal calligraphic accent — used sparingly, like a signature: the hero
// page-title flourish (AtmosphereHero, HomeHero), the gallery-detail title
// (/portofoliu/[slug]), and the admin logo mark. Ships in a single weight
// (400) only — there is no bold/black cut to request.
const imperialScript = Imperial_Script({
  variable: "--font-imperial-script",
  subsets: ["latin"],
  weight: "400",
});

// Long-form reading copy (about-page body, journal article body, pull
// quotes/testimonials) — a warm literary serif distinct from Roboto, which
// stays reserved for nav/buttons/labels and short UI text.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const heroPhotos = await getSlotPhotos("hero-home");
  const fallbackImage = heroPhotos[0];

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: "Alexandru Ciobanu — Fotografie și film",
      template: "%s — Alexandru Ciobanu",
    },
    description: content.seo.siteDescription,
    robots: { index: true, follow: true },
    openGraph: {
      siteName: "Alexandru Ciobanu",
      locale: "ro_RO",
      type: "website",
      images: fallbackImage
        ? [
            {
              url: fallbackImage.secureUrl,
              width: fallbackImage.width,
              height: fallbackImage.height,
              alt: content.seo.altFallback,
            },
          ]
        : undefined,
    },
    verification: {
      google: content.seo.googleSiteVerification,
    },
  };
}

// Runs before paint so the stored theme (or system preference) applies with
// no flash. Only the public site (src/app/(site)) reads --bg/--fg etc. off
// data-theme — admin pages use plain Tailwind neutrals and are unaffected by
// it either way.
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
  return (
    <html
      lang="ro"
      className={`${roboto.variable} ${imperialScript.variable} ${newsreader.variable} h-full antialiased`}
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
