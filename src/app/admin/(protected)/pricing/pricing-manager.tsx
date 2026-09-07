"use client";

import { useState } from "react";
import {
  PricingCategoryEditor,
  type EditorRow,
  type EditorPackage,
} from "./pricing-category-editor";
import type { PricingCategory } from "@/lib/db/models";

export interface ClientPricingCategory {
  rows: EditorRow[];
  packages: EditorPackage[];
}

const TABS: { category: PricingCategory; label: string }[] = [
  { category: "foto", label: "Foto" },
  { category: "foto-video", label: "Foto Video" },
];

export function PricingManager({
  initialFoto,
  initialFotoVideo,
}: {
  initialFoto: ClientPricingCategory;
  initialFotoVideo: ClientPricingCategory;
}) {
  const [active, setActive] = useState<PricingCategory>("foto");

  return (
    <>
      <p className="m-0 mb-5 text-sm text-neutral-500">
        Pachetele afișate în paginile Foto și Foto Video. Fiecare rând e o caracteristică
        comună categoriei — bifează pe ce pachet se aplică. Pachetele trebuie ordonate de la
        cel mai ieftin la cel mai scump (← → pe fiecare coloană) — pe site, fiecare pachet mai
        scump apare ca „tot ce are pachetul de dinainte, plus...”.
      </p>

      <div className="mb-5 flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.category}
            type="button"
            onClick={() => setActive(tab.category)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium ${
              active === tab.category
                ? "bg-neutral-900 text-white"
                : "border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Both editors stay mounted (CSS-toggled, not conditionally rendered)
          so switching tabs never discards unsaved edits in the other one. */}
      <div className={active === "foto" ? "" : "hidden"}>
        <PricingCategoryEditor
          category="foto"
          initialRows={initialFoto.rows}
          initialPackages={initialFoto.packages}
        />
      </div>
      <div className={active === "foto-video" ? "" : "hidden"}>
        <PricingCategoryEditor
          category="foto-video"
          initialRows={initialFotoVideo.rows}
          initialPackages={initialFotoVideo.packages}
        />
      </div>
    </>
  );
}
