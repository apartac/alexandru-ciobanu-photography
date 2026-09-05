"use client";

import { useActionState, useState, useTransition } from "react";
import {
  savePricingPackage,
  deletePricingPackage,
  type PricingFormState,
} from "./actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field, fieldInputClass } from "@/components/admin/field";

export interface ClientPricingPackage {
  id: string;
  category: "foto" | "foto-video";
  name: string;
  description: string;
  featuresText: string;
  featured: boolean;
  price: string;
  showPrice: boolean;
}

const CATEGORY_LABELS: Record<ClientPricingPackage["category"], string> = {
  foto: "Pachete foto",
  "foto-video": "Pachete foto video",
};

const initialState: PricingFormState = { status: "idle" };

export function PricingManager({ packages }: { packages: ClientPricingPackage[] }) {
  const [editing, setEditing] = useState<ClientPricingPackage | "new" | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(savePricingPackage, initialState);

  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.status === "success") setEditing(null);
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`Ștergi pachetul „${name}”?`)) return;
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deletePricingPackage(id);
      setDeletingId(null);
    });
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <p className="m-0 text-sm text-neutral-500">
          Pachetele afișate în paginile Foto și Foto Video.
        </p>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Adaugă pachet
        </button>
      </div>

      <div className="flex max-w-190 flex-col gap-4">
        {packages.map((pkg) => (
          <div key={pkg.id} className="rounded-lg border border-neutral-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium text-neutral-900">{pkg.name}</div>
                <div className="mt-0.5 text-xs text-neutral-500">
                  {CATEGORY_LABELS[pkg.category]}
                  {pkg.featured && " · recomandat"}
                  {pkg.showPrice && pkg.price && ` · ${pkg.price}`}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setEditing(pkg)}
                  className="rounded-md px-2 py-1 text-xs text-neutral-500 hover:bg-neutral-100"
                >
                  Editează
                </button>
                <button
                  type="button"
                  disabled={isDeleting && deletingId === pkg.id}
                  onClick={() => handleDelete(pkg.id, pkg.name)}
                  className="rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Șterge
                </button>
              </div>
            </div>
          </div>
        ))}
        {packages.length === 0 && (
          <p className="text-sm text-neutral-400">Niciun pachet încă.</p>
        )}
      </div>

      {editing !== null && (
        <AdminModal
          title={editing === "new" ? "Pachet nou" : "Editează pachetul"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Anulează
              </button>
              <button
                type="submit"
                form="pricing-form"
                disabled={pending}
                className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
              >
                {pending ? "Se salvează..." : "Salvează"}
              </button>
            </>
          }
        >
          <form id="pricing-form" action={formAction} className="flex flex-col gap-3.5">
            {editing !== "new" && <input type="hidden" name="id" value={editing.id} />}

            <Field label="Categorie">
              <select
                name="category"
                defaultValue={editing === "new" ? "foto" : editing.category}
                className={fieldInputClass}
              >
                <option value="foto">Foto</option>
                <option value="foto-video">Foto Video</option>
              </select>
            </Field>

            <Field label="Nume">
              <input
                name="name"
                defaultValue={editing === "new" ? "" : editing.name}
                required
                className={fieldInputClass}
              />
            </Field>

            <Field label="Descriere">
              <textarea
                name="description"
                defaultValue={editing === "new" ? "" : editing.description}
                required
                rows={2}
                className={`${fieldInputClass} resize-y`}
              />
            </Field>

            <Field label="Ce include (un rând per element)">
              <textarea
                name="featuresText"
                defaultValue={editing === "new" ? "" : editing.featuresText}
                required
                rows={4}
                className={`${fieldInputClass} resize-y`}
              />
            </Field>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-neutral-700">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={editing !== "new" && editing.featured}
                />
                Recomandat
              </label>
              <label className="flex items-center gap-2 text-sm text-neutral-700">
                <input
                  type="checkbox"
                  name="showPrice"
                  defaultChecked={editing !== "new" && editing.showPrice}
                />
                Afișează prețul pe site
              </label>
            </div>

            <Field label="Preț (afișat doar dacă e bifat mai sus)">
              <input
                name="price"
                defaultValue={editing === "new" ? "" : editing.price}
                placeholder="ex: 1.500 €"
                className={fieldInputClass}
              />
            </Field>

            {state.status === "error" && (
              <span className="text-xs text-red-600">{state.message}</span>
            )}
          </form>
        </AdminModal>
      )}
    </>
  );
}
