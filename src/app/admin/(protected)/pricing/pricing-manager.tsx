"use client";

import { useActionState, useState } from "react";
import {
  PricingCategoryEditor,
  type EditorRow,
  type EditorPackage,
} from "./pricing-category-editor";
import { savePricingYear, type PricingYearFormState } from "./actions";
import { fieldInputClass } from "@/components/admin/field";
import type { PricingCategory } from "@/lib/db/models";

export interface ClientPricingCategory {
  rows: EditorRow[];
  packages: EditorPackage[];
}

const TABS: { category: PricingCategory; label: string }[] = [
  { category: "foto", label: "Foto" },
  { category: "foto-video", label: "Foto Video" },
];

const yearInitialState: PricingYearFormState = { status: "idle" };

function PricingYearEditor({ initialYear }: { initialYear: number }) {
  const [state, formAction, pending] = useActionState(savePricingYear, yearInitialState);

  return (
    <form
      action={formAction}
      className="mb-5 flex flex-wrap items-center gap-2.5 rounded-lg border border-neutral-200 bg-white p-4"
    >
      <label className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-neutral-700">
        Anul afișat pe paginile Foto / Foto Video
        <input
          type="number"
          name="pricingYear"
          defaultValue={initialYear}
          required
          className={`${fieldInputClass} w-24`}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
      >
        {pending ? "Se salvează..." : "Salvează"}
      </button>
      {state.status === "success" && (
        <span className="text-xs text-green-700">Salvat.</span>
      )}
      {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
    </form>
  );
}

export function PricingManager({
  initialFoto,
  initialFotoVideo,
  initialPricingYear,
}: {
  initialFoto: ClientPricingCategory;
  initialFotoVideo: ClientPricingCategory;
  initialPricingYear: number;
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

      <PricingYearEditor initialYear={initialPricingYear} />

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
