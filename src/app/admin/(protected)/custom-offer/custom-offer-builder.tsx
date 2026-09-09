"use client";

import { useMemo, useState } from "react";
import { generatePackagePdf } from "../pricing/pdf-actions";
import { Field, fieldInputClass } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";
import type { PricingCategory } from "@/lib/db/models";

export interface ClientOfferRow {
  id: string;
  category: PricingCategory;
  label: string;
}

export interface ClientOfferPackage {
  id: string;
  category: PricingCategory;
  name: string;
  description: string;
  price: string;
  features: { rowId: string; note?: string }[];
}

const CATEGORY_LABELS: Record<PricingCategory, string> = {
  foto: "Pachet Foto",
  "foto-video": "Pachet Foto Video",
};

const CATEGORIES: PricingCategory[] = ["foto", "foto-video"];

export function CustomOfferBuilder({
  rows,
  packages,
}: {
  rows: ClientOfferRow[];
  packages: ClientOfferPackage[];
}) {
  const [category, setCategory] = useState<PricingCategory>("foto");
  const categoryPackages = useMemo(
    () => packages.filter((pkg) => pkg.category === category),
    [packages, category],
  );

  const [packageId, setPackageId] = useState<string | undefined>(categoryPackages[0]?.id);
  const selectedPackage = categoryPackages.find((pkg) => pkg.id === packageId) ?? categoryPackages[0];

  // Only the rows this specific package actually includes, each carrying the
  // package's own note for it — not the whole category matrix.
  const packageRows = useMemo(() => {
    if (!selectedPackage) return [];
    const noteByRowId = new Map(selectedPackage.features.map((f) => [f.rowId, f.note]));
    return rows
      .filter((row) => row.category === category && noteByRowId.has(row.id))
      .map((row) => ({ ...row, note: noteByRowId.get(row.id) }));
  }, [rows, category, selectedPackage]);

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [price, setPrice] = useState("");
  const [extraItems, setExtraItems] = useState<{ id: string; label: string }[]>([]);
  const [newExtraLabel, setNewExtraLabel] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Every feature starts included (that's what the chosen package already
  // offers) and the price starts at the package's own — the admin trims both
  // down for this specific client from there. Re-syncs whenever a different
  // package is picked, discarding the previous package's selections. Done
  // during render (React's documented pattern for "adjust state when a prop
  // changes"), not an effect — an effect would commit the stale
  // checked/price from the previous package for one extra render first.
  // Starts at a sentinel that can never equal a real package id, so the very
  // first render also runs the sync below — seeding this from
  // `selectedPackage?.id` directly would make the initial comparison true by
  // construction and skip populating checked/price for the default package.
  const [syncedPackageId, setSyncedPackageId] = useState<string | null>(null);
  if ((selectedPackage?.id ?? null) !== syncedPackageId) {
    setSyncedPackageId(selectedPackage?.id ?? null);
    setChecked(Object.fromEntries(selectedPackage?.features.map((f) => [f.rowId, true]) ?? []));
    setPrice(selectedPackage?.price ?? "");
    setExtraItems([]);
    setNewExtraLabel("");
    setError(null);
  }

  function addExtraItem() {
    const label = newExtraLabel.trim();
    if (!label) return;
    setExtraItems((prev) => [...prev, { id: crypto.randomUUID(), label }]);
    setNewExtraLabel("");
  }

  function removeExtraItem(id: string) {
    setExtraItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleCategoryChange(next: PricingCategory) {
    setCategory(next);
    setPackageId(packages.find((pkg) => pkg.category === next)?.id);
  }

  async function handleDownload() {
    if (!selectedPackage) return;
    setPending(true);
    setError(null);
    try {
      const items = [
        ...packageRows.filter((row) => checked[row.id]).map((row) => ({ label: row.label, note: row.note })),
        ...extraItems.map((item) => ({ label: item.label })),
      ];

      const result = await generatePackagePdf({
        categoryLabel: CATEGORY_LABELS[category],
        name: selectedPackage.name,
        description: selectedPackage.description,
        price: price.trim() || undefined,
        items,
      });

      if (result.status !== "success" || !result.base64 || !result.filename) {
        setError(result.message ?? "Nu am putut genera PDF-ul.");
        return;
      }

      const binary = atob(result.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setPending(false);
    }
  }

  const includedCount = packageRows.filter((row) => checked[row.id]).length;

  return (
    <div className="flex max-w-160 flex-col gap-6">
      <p className="m-0 text-sm text-neutral-500">
        Alege un pachet ca punct de plecare, bifează doar ce oferi clientului respectiv și
        modifică prețul dacă e cazul — apoi descarcă oferta ca PDF. Pachetul original din{" "}
        <span className="font-medium text-neutral-700">Pachete</span> nu se modifică.
      </p>

      <div className="flex flex-col gap-3.5 rounded-lg border border-neutral-200 bg-white p-5">
        <Field label="Categorie">
          <div className="flex gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCategoryChange(c)}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  category === c
                    ? "bg-neutral-900 text-white"
                    : "border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Pachet">
          <select
            value={packageId ?? ""}
            onChange={(e) => setPackageId(e.target.value)}
            className={fieldInputClass}
          >
            {categoryPackages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Preț pentru acest client">
          <ExpandableField label="Preț pentru acest client" value={price} onChange={setPrice} placeholder="ex. 1.500 €" />
        </Field>
      </div>

      {selectedPackage && (
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">
              Ce include oferta ({includedCount}/{packageRows.length})
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {packageRows.map((row) => (
              <label key={row.id} className="flex items-start gap-2.5 text-sm text-neutral-900">
                <input
                  type="checkbox"
                  checked={checked[row.id] ?? false}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [row.id]: e.target.checked }))}
                  className="mt-0.5"
                />
                <span>
                  {row.label}
                  {row.note && <span className="text-neutral-500"> — {row.note}</span>}
                </span>
              </label>
            ))}
            {packageRows.length === 0 && (
              <p className="m-0 text-sm text-neutral-400">Acest pachet nu are caracteristici incluse.</p>
            )}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-neutral-200 bg-white p-5">
        <span className="text-xs font-medium text-neutral-500">
          Ceva în plus, doar pentru acest client
        </span>
        <div className="mt-3.5 flex flex-col gap-2.5">
          {extraItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2.5 text-sm text-neutral-900">
              <span>{item.label}</span>
              <button
                type="button"
                onClick={() => removeExtraItem(item.id)}
                className="shrink-0 rounded px-1.5 py-0.5 text-xs text-red-600 hover:bg-red-50"
              >
                Șterge
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3.5 flex gap-2">
          <input
            value={newExtraLabel}
            onChange={(e) => setNewExtraLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addExtraItem();
              }
            }}
            placeholder="ex. Filmare cu drona"
            className={`flex-1 ${fieldInputClass}`}
          />
          <button
            type="button"
            onClick={addExtraItem}
            disabled={!newExtraLabel.trim()}
            className="shrink-0 rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
          >
            Adaugă
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={pending || !selectedPackage}
          onClick={handleDownload}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {pending ? "Se generează..." : "Descarcă PDF"}
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    </div>
  );
}
