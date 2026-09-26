import type { Metadata } from "next";
import { Roboto, Imperial_Script, Cormorant_Garamond } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { content } from "@/lib/content";
import { getSlotPhotos } from "@/lib/db/photos";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

// Admin panel only now — the public site overrides to font-serif
// (Cormorant Garamond) at its own layout root. Kept as the app-wide default
// so the admin UI stays on a plain, non-editorial font stack.
const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "latin-ext"],
  weight: ["200", "300", "400", "500"],
});

// A formal calligraphic accent — used sparingly, for page-level titles only:
// the hero page-title flourish (AtmosphereHero, HomeHero), the gallery-detail
// and article titles, and the admin logo mark. Ships in a single weight
// (400) only — there is no bold/black cut to request.
const imperialScript = Imperial_Script({
  variable: "--font-imperial-script",
  subsets: ["latin"],
  weight: "400",
});

// The public site's general-purpose font — every UI/body element that isn't
// a page title (see imperialScript above). Applied at src/app/(site)/layout.tsx
// via the `font-serif` utility so it cascades to nav/buttons/labels/copy
// without touching the admin panel's Roboto default.
const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "700"],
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
      className={`${roboto.variable} ${imperialScript.variable} ${cormorantGaramond.variable} h-full antialiased`}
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
