import { getLang } from "@/lib/i18n/get-lang";
import { SiteNav } from "@/components/nav/site-nav";
import { SiteFooter } from "@/components/footer/site-footer";
import { CustomCursor } from "@/components/cursor/custom-cursor";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();

  return (
    <div className="contents site-cursor-active">
      <SiteNav lang={lang} />
      <main className="flex-1">{children}</main>
      <SiteFooter lang={lang} />
      <CustomCursor />
    </div>
  );
}
