"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { addSlotPhotos, deleteSlotPhoto, reorderSlot, type PhotosFormState } from "./actions";
import { FileField } from "@/components/admin/file-field";
import { SLOT_MAX_PHOTOS, type PhotoSlot } from "@/lib/db/models";
import type { AdminPhoto } from "@/lib/db/photos";

const SLOT_META: { slot: PhotoSlot; label: string; description: string }[] = [
  {
    slot: "hero-home",
    label: "Fundal Acasă",
    description: "Apare în fundalul paginii Acasă.",
  },
  {
    slot: "hero-fotovideo",
    label: "Fundal Foto Video",
    description: "Apare în fundalul paginii Foto Video.",
  },
  {
    slot: "hero-about",
    label: "Fundal Despre",
    description: "Apare în fundalul paginii Despre.",
  },
  {
    slot: "hero-journal",
    label: "Fundal Jurnal",
    description: "Apare în fundalul paginii Jurnal.",
  },
  {
    slot: "portrait-about",
    label: "Portret Despre",
    description: "Fotografia mare de lângă statistica „12 ani” din pagina Despre.",
  },
  {
    slot: "hero-portfolio",
    label: "Fundal Portofoliu",
    description: "Apare în fundalul paginii Portofoliu.",
  },
  {
    slot: "hero-photo",
    label: "Fundal Foto",
    description: "Apare în fundalul paginii Foto.",
  },
  {
    slot: "hero-video-portfolio",
    label: "Fundal Portofoliu Video",
    description: "Apare în fundalul paginii Portofoliu Video.",
  },
  {
    slot: "mosaic-home",
    label: "Mozaic Acasă",
    description: "Grila de fotografii de pe pagina Acasă — orice număr de fotografii.",
  },
];

const initialState: PhotosFormState = { status: "idle" };

export function PhotosManager({ bySlot }: { bySlot: Record<PhotoSlot, AdminPhoto[]> }) {
  return (
    <div className="flex flex-col gap-8">
      <p className="m-0 text-sm text-neutral-500">
        Fotografiile de fundal și din mozaicul de pe Acasă. Fiecare grup e independent — poți
        adăuga, șterge sau reordona fotografiile dintr-un grup fără să afectezi celelalte.
      </p>
      {SLOT_META.map((meta) => (
        <SlotSection
          key={meta.slot}
          slot={meta.slot}
          label={meta.label}
          description={meta.description}
          initialPhotos={bySlot[meta.slot]}
          maxPhotos={SLOT_MAX_PHOTOS[meta.slot]}
        />
      ))}
    </div>
  );
}

function SlotSection({
  slot,
  label,
  description,
  initialPhotos,
  maxPhotos,
}: {
  slot: PhotoSlot;
  label: string;
  description: string;
  initialPhotos: AdminPhoto[];
  maxPhotos?: number;
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [orderDirty, setOrderDirty] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isSavingOrder, startSaveOrderTransition] = useTransition();
  const [addState, addFormAction, addPending] = useActionState(addSlotPhotos, initialState);
  const [addKey, setAddKey] = useState(0);

  const [handledAdd, setHandledAdd] = useState(addState);
  if (addState !== handledAdd) {
    setHandledAdd(addState);
    if (addState.status === "success" && addState.added) {
      setPhotos((prev) => [...prev, ...addState.added!]);
      setAddKey((k) => k + 1); // remounts FileField so its stale previews clear
    }
  }

  function move(index: number, direction: -1 | 1) {
    setPhotos((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setOrderDirty(true);
  }

  function handleDelete(id: string) {
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deleteSlotPhoto(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      setDeletingId(null);
    });
  }

  function handleSaveOrder() {
    startSaveOrderTransition(async () => {
      await reorderSlot(slot, photos.map((p) => p.id));
      setOrderDirty(false);
    });
  }

  const atMax = maxPhotos !== undefined && photos.length >= maxPhotos;

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5">
      <h2 className="m-0 text-sm font-semibold text-neutral-900">{label}</h2>
      <p className="m-0 mt-1 text-xs text-neutral-500">{description}</p>

      {maxPhotos === 1 ? (
        <PortraitSlot
          slot={slot}
          photo={photos[0] ?? null}
          onChange={(next) => setPhotos(next ? [next] : [])}
        />
      ) : (
        <>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {photos.map((photo, index) => (
              <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-md">
                <Image src={photo.secureUrl} alt="" fill sizes="120px" className="object-cover" />
                <div className="absolute inset-0 flex items-end justify-center gap-1 bg-black/0 p-1 opacity-0 group-hover:bg-black/40 group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-neutral-900 disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === photos.length - 1}
                    onClick={() => move(index, 1)}
                    className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-neutral-900 disabled:opacity-40"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting && deletingId === photo.id}
                    onClick={() => handleDelete(photo.id)}
                    className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-red-600 disabled:opacity-50"
                  >
                    Șterge
                  </button>
                </div>
              </div>
            ))}
            {photos.length === 0 && (
              <p className="col-span-full m-0 text-xs text-neutral-400">Nicio fotografie încă.</p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <form action={addFormAction} className="flex flex-1 items-center gap-2">
              <input type="hidden" name="slot" value={slot} />
              <div className="flex-1">
                <FileField key={addKey} name="files" accept="image/*" multiple={!atMax} />
              </div>
              <button
                type="submit"
                disabled={addPending || atMax}
                className="shrink-0 rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                {addPending ? "Se adaugă..." : "Adaugă"}
              </button>
            </form>
            <button
              type="button"
              disabled={!orderDirty || isSavingOrder}
              onClick={handleSaveOrder}
              className="shrink-0 rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
            >
              {isSavingOrder ? "Se salvează..." : "Salvează ordinea"}
            </button>
          </div>
          {addState.status === "error" && (
            <p className="m-0 mt-2 text-xs text-red-600">{addState.message}</p>
          )}
        </>
      )}
    </section>
  );
}

// A slot capped at exactly one photo gets a simpler control than the
// multi-photo grid: no arrows (nothing to reorder), no multi-select dropzone
// (misleading — the action rejects anything past one). Empty shows a plain
// add button; occupied shows the photo with an "Înlocuiește" control that
// chains delete-then-add as a single click from the admin's perspective.
function PortraitSlot({
  slot,
  photo,
  onChange,
}: {
  slot: PhotoSlot;
  photo: AdminPhoto | null;
  onChange: (next: AdminPhoto | null) => void;
}) {
  const [addState, addFormAction, addPending] = useActionState(addSlotPhotos, initialState);
  const [isReplacing, startReplaceTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [handledAdd, setHandledAdd] = useState(addState);
  if (addState !== handledAdd) {
    setHandledAdd(addState);
    if (addState.status === "success" && addState.added?.[0]) onChange(addState.added[0]);
  }

  function handleReplaceFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    startReplaceTransition(async () => {
      if (photo) await deleteSlotPhoto(photo.id);
      const fd = new FormData();
      fd.set("slot", slot);
      fd.append("files", file);
      const result = await addSlotPhotos(initialState, fd);
      if (result.status === "success" && result.added?.[0]) {
        onChange(result.added[0]);
      } else {
        onChange(null);
        setError(result.message ?? "Nu am putut înlocui fotografia.");
      }
    });
  }

  if (!photo) {
    return (
      <form action={addFormAction} className="mt-4 flex items-center gap-2">
        <input type="hidden" name="slot" value={slot} />
        <div className="flex-1">
          <FileField name="files" accept="image/*" placeholder="Alege o fotografie" />
        </div>
        <button
          type="submit"
          disabled={addPending}
          className="shrink-0 rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
        >
          {addPending ? "Se adaugă..." : "Adaugă"}
        </button>
        {addState.status === "error" && (
          <p className="m-0 text-xs text-red-600">{addState.message}</p>
        )}
      </form>
    );
  }

  return (
    <div className="mt-4 flex items-center gap-3">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md">
        <Image src={photo.secureUrl} alt="" fill sizes="80px" className="object-cover" />
      </div>
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => handleReplaceFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={isReplacing}
        onClick={() => replaceInputRef.current?.click()}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
      >
        {isReplacing ? "Se înlocuiește..." : "Înlocuiește"}
      </button>
      {error && <p className="m-0 text-xs text-red-600">{error}</p>}
    </div>
  );
}
