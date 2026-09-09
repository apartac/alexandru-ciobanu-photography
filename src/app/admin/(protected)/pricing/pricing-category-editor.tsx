"use client";

import { useActionState, useState, type FormEvent } from "react";
import { savePricingCategory, type PricingMatrixFormState } from "./actions";
import { generatePackagePdf } from "./pdf-actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field, fieldInputClass } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";
import type { PricingCategory } from "@/lib/db/models";

const CATEGORY_LABELS: Record<PricingCategory, string> = {
  foto: "Pachet Foto",
  "foto-video": "Pachet Foto Video",
};

export interface EditorRow {
  clientId: string;
  label: string;
}

export interface EditorCell {
  included: boolean;
  note: string;
}

export interface EditorPackage {
  clientId: string;
  name: string;
  description: string;
  price: string;
  showPrice: boolean;
  featured: boolean;
  cells: Record<string, EditorCell>; // keyed by row clientId
}

const initialState: PricingMatrixFormState = { status: "idle" };

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function PricingCategoryEditor({
  category,
  initialRows,
  initialPackages,
}: {
  category: PricingCategory;
  initialRows: EditorRow[];
  initialPackages: EditorPackage[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [packages, setPackages] = useState(initialPackages);
  const [editingPackage, setEditingPackage] = useState<EditorPackage | "new" | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  // The inline note input is only `compactFieldInputClass` (text-xs, sized
  // for a dense table cell) — too small to comfortably type into, especially
  // on mobile. Tapping it opens this larger editor instead of typing in
  // place.
  const [editingNote, setEditingNote] = useState<{
    packageId: string;
    rowId: string;
    packageName: string;
    rowLabel: string;
    value: string;
  } | null>(null);
  const [state, formAction, pending] = useActionState(savePricingCategory, initialState);

  function moveRow(index: number, direction: -1 | 1) {
    setRows((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  // Package order matters on the public site: the cheapest package shows its
  // full list, every pricier one is framed as "everything the previous
  // package has, plus X" (src/components/pricing/pricing-table.tsx) — so
  // packages must stay ordered cheapest-first, same idea as row reordering.
  function movePackage(index: number, direction: -1 | 1) {
    setPackages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function updateRowLabel(clientId: string, label: string) {
    setRows((prev) => prev.map((r) => (r.clientId === clientId ? { ...r, label } : r)));
  }

  function removeRow(clientId: string) {
    setRows((prev) => prev.filter((r) => r.clientId !== clientId));
    setPackages((prev) =>
      prev.map((p) => {
        if (!(clientId in p.cells)) return p;
        const cells = { ...p.cells };
        delete cells[clientId];
        return { ...p, cells };
      }),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, { clientId: newId("row"), label: "" }]);
  }

  function toggleCell(packageId: string, rowId: string) {
    setPackages((prev) =>
      prev.map((p) => {
        if (p.clientId !== packageId) return p;
        const current = p.cells[rowId] ?? { included: false, note: "" };
        return { ...p, cells: { ...p.cells, [rowId]: { ...current, included: !current.included } } };
      }),
    );
  }

  function updateCellNote(packageId: string, rowId: string, note: string) {
    setPackages((prev) =>
      prev.map((p) => {
        if (p.clientId !== packageId) return p;
        const current = p.cells[rowId] ?? { included: true, note: "" };
        return { ...p, cells: { ...p.cells, [rowId]: { ...current, note } } };
      }),
    );
  }

  function removePackage(clientId: string, name: string) {
    if (!confirm(`Ștergi pachetul „${name || "fără nume"}” din matrice?`)) return;
    setPackages((prev) => prev.filter((p) => p.clientId !== clientId));
  }

  async function downloadPackagePdf(pkg: EditorPackage) {
    setDownloadingId(pkg.clientId);
    try {
      // Built from the editor's current in-memory state, not a saved Mongo
      // document — the button works on unsaved edits too, no need to hit
      // Salvează first.
      const items = rows
        .map((row) => {
          const cell = pkg.cells[row.clientId];
          if (!cell?.included) return null;
          return { label: row.label, note: cell.note.trim() || undefined };
        })
        .filter((item): item is { label: string; note: string | undefined } => item !== null);

      const result = await generatePackagePdf({
        categoryLabel: CATEGORY_LABELS[category],
        name: pkg.name || "Pachet fără nume",
        description: pkg.description,
        price: pkg.showPrice && pkg.price ? pkg.price : undefined,
        items,
      });

      if (result.status !== "success" || !result.base64 || !result.filename) {
        alert(result.message ?? "Nu am putut genera PDF-ul.");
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
      setDownloadingId(null);
    }
  }

  function savePackageFields(fields: Omit<EditorPackage, "cells">, editing: EditorPackage | "new") {
    if (editing === "new") {
      setPackages((prev) => [...prev, { ...fields, cells: {} }]);
    } else {
      setPackages((prev) => prev.map((p) => (p.clientId === editing.clientId ? { ...p, ...fields } : p)));
    }
    setEditingPackage(null);
  }

  const payload = JSON.stringify({
    category,
    rows: rows.map((r) => ({ clientId: r.clientId, label: r.label })),
    packages: packages.map((p) => ({
      clientId: p.clientId,
      name: p.name,
      description: p.description,
      price: p.price,
      showPrice: p.showPrice,
      featured: p.featured,
      features: Object.entries(p.cells)
        .filter(([, cell]) => cell.included)
        .map(([rowClientId, cell]) => ({
          rowClientId,
          ...(cell.note.trim() ? { note: cell.note.trim() } : {}),
        })),
    })),
  });

  const formId = `pricing-form-${category}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Holds only the serialized draft — kept out of the table so pressing
          Enter while editing a row label or note never triggers a submit. */}
      <form id={formId} action={formAction}>
        <input type="hidden" name="payload" value={payload} readOnly />
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-56 border-b border-neutral-200 px-3 py-2.5 text-left text-xs font-medium text-neutral-500">
                Caracteristică
              </th>
              {packages.map((pkg, index) => (
                <th
                  key={pkg.clientId}
                  className="min-w-45 border-b border-l border-neutral-200 px-3 py-2.5 text-left align-top"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-neutral-900">
                      {pkg.name || "(fără nume)"}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {pkg.featured && "recomandat · "}
                      {pkg.showPrice && pkg.price ? pkg.price : "preț ascuns"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => movePackage(index, -1)}
                        className="px-1 text-neutral-500 disabled:opacity-30"
                        aria-label="Mută pachetul mai ieftin"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={index === packages.length - 1}
                        onClick={() => movePackage(index, 1)}
                        className="px-1 text-neutral-500 disabled:opacity-30"
                        aria-label="Mută pachetul mai scump"
                      >
                        →
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPackage(pkg)}
                        className="rounded px-1.5 py-0.5 text-[11px] text-neutral-600 hover:bg-neutral-100"
                      >
                        Editează
                      </button>
                      <button
                        type="button"
                        onClick={() => removePackage(pkg.clientId, pkg.name)}
                        className="rounded px-1.5 py-0.5 text-[11px] text-red-600 hover:bg-red-50"
                      >
                        Șterge
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={downloadingId === pkg.clientId}
                      onClick={() => downloadPackagePdf(pkg)}
                      className="self-start rounded px-1.5 py-0.5 text-[11px] text-neutral-600 hover:bg-neutral-100 disabled:opacity-50"
                    >
                      {downloadingId === pkg.clientId ? "Se generează..." : "Descarcă PDF"}
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.clientId} className="border-b border-neutral-100 last:border-0">
                <td className="px-3 py-2 align-top">
                  <div className="flex items-start gap-1">
                    <div className="w-32">
                      <ExpandableField
                        label="Etichetă rând"
                        value={row.label}
                        onChange={(label) => updateRowLabel(row.clientId, label)}
                        placeholder="Etichetă rând"
                      />
                    </div>
                    <div className="flex flex-col">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveRow(index, -1)}
                        className="px-1 text-neutral-500 disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === rows.length - 1}
                        onClick={() => moveRow(index, 1)}
                        className="px-1 text-neutral-500 disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRow(row.clientId)}
                      className="px-1 text-red-600"
                      aria-label="Șterge rândul"
                    >
                      ✕
                    </button>
                  </div>
                </td>
                {packages.map((pkg) => {
                  const cell = pkg.cells[row.clientId] ?? { included: false, note: "" };
                  return (
                    <td key={pkg.clientId} className="border-l border-neutral-100 px-3 py-2 align-top">
                      <div className="flex flex-col gap-1">
                        <label className="flex items-center gap-1.5 text-xs text-neutral-700">
                          <input
                            type="checkbox"
                            checked={cell.included}
                            onChange={() => toggleCell(pkg.clientId, row.clientId)}
                          />
                          inclus
                        </label>
                        {cell.included && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingNote({
                                packageId: pkg.clientId,
                                rowId: row.clientId,
                                packageName: pkg.name || "(fără nume)",
                                rowLabel: row.label || "Rând fără etichetă",
                                value: cell.note,
                              })
                            }
                            className="rounded border border-dashed border-neutral-300 px-1.5 py-1 text-left text-xs hover:border-neutral-400 hover:bg-neutral-50"
                          >
                            {cell.note ? (
                              <span className="text-neutral-700">{cell.note}</span>
                            ) : (
                              <span className="text-neutral-400">Notă (opțional)</span>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={1 + packages.length} className="px-3 py-6 text-center text-neutral-400">
                  Niciun rând încă.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addRow}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
          >
            + Adaugă rând
          </button>
          <button
            type="button"
            onClick={() => setEditingPackage("new")}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
          >
            + Adaugă pachet
          </button>
        </div>
        <div className="flex items-center gap-3">
          {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
          {state.status === "success" && <span className="text-xs text-emerald-600">Salvat.</span>}
          <button
            type="submit"
            form={formId}
            disabled={pending}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {pending ? "Se salvează..." : "Salvează"}
          </button>
        </div>
      </div>

      {editingPackage !== null && (
        <PackageFieldsModal
          key={editingPackage === "new" ? "new" : editingPackage.clientId}
          editing={editingPackage}
          onClose={() => setEditingPackage(null)}
          onSave={(fields) => savePackageFields(fields, editingPackage)}
        />
      )}

      {editingNote && (
        <AdminModal
          title={editingNote.rowLabel}
          onClose={() => setEditingNote(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditingNote(null)}
                className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Anulează
              </button>
              <button
                type="submit"
                form="note-editor-form"
                className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Salvează
              </button>
            </>
          }
        >
          <form
            id="note-editor-form"
            onSubmit={(e) => {
              e.preventDefault();
              updateCellNote(editingNote.packageId, editingNote.rowId, editingNote.value);
              setEditingNote(null);
            }}
            className="flex flex-col gap-3.5"
          >
            <p className="m-0 text-xs text-neutral-500">{editingNote.packageName}</p>
            <textarea
              autoFocus
              value={editingNote.value}
              onChange={(e) => setEditingNote((prev) => prev && { ...prev, value: e.target.value })}
              rows={4}
              maxLength={200}
              placeholder="ex. minim 1500 fotografii"
              className={`${fieldInputClass} resize-none`}
            />
          </form>
        </AdminModal>
      )}
    </div>
  );
}

function PackageFieldsModal({
  editing,
  onClose,
  onSave,
}: {
  editing: EditorPackage | "new";
  onClose: () => void;
  onSave: (fields: Omit<EditorPackage, "cells">) => void;
}) {
  const defaults = editing === "new" ? null : editing;
  const [name, setName] = useState(defaults?.name ?? "");
  const [description, setDescription] = useState(defaults?.description ?? "");
  const [price, setPrice] = useState(defaults?.price ?? "");
  const [showPrice, setShowPrice] = useState(defaults?.showPrice ?? false);
  const [featured, setFeatured] = useState(defaults?.featured ?? false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    onSave({
      clientId: defaults?.clientId ?? newId("pkg"),
      name: name.trim(),
      description: description.trim(),
      price,
      showPrice,
      featured,
    });
  }

  return (
    <AdminModal
      title={editing === "new" ? "Pachet nou" : "Editează pachetul"}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Anulează
          </button>
          <button
            type="submit"
            form="pricing-package-fields"
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Salvează pachetul
          </button>
        </>
      }
    >
      <form id="pricing-package-fields" onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <Field label="Nume">
          <ExpandableField label="Nume pachet" value={name} onChange={setName} required />
        </Field>
        <Field label="Descriere">
          <ExpandableField
            label="Descriere pachet"
            value={description}
            onChange={setDescription}
            multiline
            rows={4}
            required
          />
        </Field>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Recomandat
          </label>
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input type="checkbox" checked={showPrice} onChange={(e) => setShowPrice(e.target.checked)} />
            Afișează prețul pe site
          </label>
        </div>
        <Field label="Preț (afișat doar dacă e bifat mai sus)">
          <ExpandableField label="Preț" value={price} onChange={setPrice} placeholder="ex: 1.500 €" />
        </Field>
      </form>
    </AdminModal>
  );
}
