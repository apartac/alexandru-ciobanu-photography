import type { Metadata } from "next";
import { Roboto, Dancing_Script, Cormorant_Garamond } from "next/font/google";
import Script from "next/script";
import { getLang } from "@/lib/i18n/get-lang";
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

export const metadata: Metadata = {
  title: "Alexandru Ciobanu — Fotografie de eveniment",
  description:
    "Fotografie de eveniment în Neamț și în toată țara — nunți, petreceri corporate, concerte.",
};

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
      </body>
    </html>
  );
}
