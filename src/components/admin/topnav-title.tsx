"use client";

import { usePathname } from "next/navigation";

const TITLES: [prefix: string, title: string][] = [
  ["/admin/galleries", "Galerii — Portofoliu"],
  ["/admin/pricing", "Pachete de prețuri"],
  ["/admin/journal", "Articole de jurnal"],
  ["/admin/photos", "Fotografii — fundal & homepage"],
  ["/admin/video-portfolio", "Portofoliu Video"],
  ["/admin/custom-offer", "Ofertă personalizată pentru client"],
  ["/admin/content", "Texte site"],
  ["/admin/testimonials", "Testimoniale"],
  ["/admin/process-steps", "Cum lucrăm — Foto & Foto Video"],
];

export function TopnavTitle() {
  const pathname = usePathname();
  const title =
    TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "Panou admin";

  return <div className="flex-1 text-[15px] font-medium text-neutral-900">{title}</div>;
}
