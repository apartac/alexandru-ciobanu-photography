import { setLanguage } from "@/lib/i18n/actions";
import type { Lang } from "@/lib/i18n/get-lang";

export function LanguageToggle({
  lang,
  label,
  bordered = false,
}: {
  lang: Lang;
  label: string;
  bordered?: boolean;
}) {
  const next: Lang = lang === "ro" ? "en" : "ro";

  return (
    // suppressHydrationWarning: some browser extensions (coupon/autofill
    // helpers, password managers) tag every <form> with their own unique-id
    // attribute (e.g. __gcruniqueid) after the server HTML is sent — a
    // false-positive mismatch React itself calls out as an expected case,
    // not a real bug in this component.
    <form action={setLanguage.bind(null, next)} suppressHydrationWarning>
      <button
        type="submit"
        aria-label={label}
        className={`flex h-8.5 w-8.5 items-center justify-center rounded-full bg-transparent text-[10.5px] font-medium tracking-[0.04em] text-fg ${
          bordered ? "border border-border3" : "border-0"
        }`}
      >
        {lang.toUpperCase()}
      </button>
    </form>
  );
}
