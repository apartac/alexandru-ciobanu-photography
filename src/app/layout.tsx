import type { Metadata } from "next";
import { Roboto, Dancing_Script, Cormorant_Garamond } from "next/font/google";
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
