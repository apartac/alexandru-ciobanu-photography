"use client";

import { useActionState, useState, useTransition } from "react";
import Image from "next/image";
import {
  saveGallery,
  deleteGallery,
  removeGalleryImage,
  setGalleryCover,
  type GalleryFormState,
} from "./actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field } from "@/components/admin/field";
import { FileField } from "@/components/admin/file-field";
import { ExpandableField } from "@/components/admin/expandable-field";

export interface ClientImage {
  publicId: string;
  secureUrl: string;
}

export interface ClientGallery {
  id: string;
  title: string;
  category: string;
  location: string;
  images: ClientImage[];
}

const saveInitialState: GalleryFormState = { status: "idle" };

export function GalleryManager({ galleries }: { galleries: ClientGallery[] }) {
  const [editing, setEditing] = useState<ClientGallery | "new" | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleDelete(id: string, title: string) {
    if (!confirm(`Ștergi galeria „${title}”?`)) return;
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deleteGallery(id);
      setDeletingId(null);
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-neutral-500">
          Galeriile afișate în pagina Portofoliu.
        </p>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Adaugă galerie
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-120 text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs text-neutral-500">
              <th className="px-4 py-2.5 font-medium">Galerie</th>
              <th className="px-4 py-2.5 font-medium">Locație</th>
              <th className="px-4 py-2.5 font-medium">Fotografii</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {galleries.map((gallery) => (
              <tr key={gallery.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-medium whitespace-nowrap text-neutral-900">{gallery.title}</td>
                <td className="px-4 py-3 whitespace-nowrap text-neutral-500">
                  {gallery.category} · {gallery.location}
                </td>
                <td className="px-4 py-3 text-neutral-500">{gallery.images.length}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing(gallery)}
                    className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"
                  >
                    Editează
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting && deletingId === gallery.id}
                    onClick={() => handleDelete(gallery.id, gallery.title)}
                    className="ml-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Șterge
                  </button>
                </td>
              </tr>
            ))}
            {galleries.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-400">
                  Nicio galerie încă.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing === "new" && <NewGalleryForm onClose={() => setEditing(null)} />}
      {editing !== null && editing !== "new" && (
        <EditGalleryForm
          key={editing.id}
          gallery={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

// The form still submits natively via a Server Action reading FormData
// (saveGallery), so each field's current value rides along as a hidden
// input — only the visible editing UI moved from a plain <input> to the
// tap-to-open-a-modal ExpandableField.
function GalleryFields({
  defaults,
}: {
  defaults?: Pick<ClientGallery, "title" | "category" | "location">;
}) {
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [category, setCategory] = useState(defaults?.category ?? "");
  const [location, setLocation] = useState(defaults?.location ?? "");

  return (
    <>
      <input type="hidden" name="title" value={title} />
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="location" value={location} />
      <Field label="Titlu">
        <ExpandableField label="Titlu" value={title} onChange={setTitle} required />
      </Field>
      <Field label="Categorie">
        <ExpandableField label="Categorie" value={category} onChange={setCategory} required />
      </Field>
      <Field label="Locație">
        <ExpandableField label="Locație" value={location} onChange={setLocation} required />
      </Field>
    </>
  );
}

function NewGalleryForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(saveGallery, saveInitialState);

  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.status === "success") onClose();
  }

  return (
    <AdminModal
      title="Galerie nouă"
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
            form="gallery-form-new"
            disabled={pending}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {pending ? "Se salvează..." : "Salvează"}
          </button>
        </>
      }
    >
      <form id="gallery-form-new" action={formAction} className="flex flex-col gap-3.5">
        <GalleryFields />
        <p className="m-0 text-xs text-neutral-400">
          Poți adăuga fotografii după ce salvezi galeria, din ecranul de editare.
        </p>
        {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
      </form>
    </AdminModal>
  );
}

function EditGalleryForm({ gallery, onClose }: { gallery: ClientGallery; onClose: () => void }) {
  const [saveState, saveFormAction, savePending] = useActionState(saveGallery, saveInitialState);
  const [isBusy, startTransition] = useTransition();
  const [images, setImages] = useState(gallery.images);

  const [handledSave, setHandledSave] = useState(saveState);
  if (saveState !== handledSave) {
    setHandledSave(saveState);
    if (saveState.status === "success") onClose();
  }

  function handleRemove(publicId: string) {
    startTransition(async () => {
      await removeGalleryImage(gallery.id, publicId);
      setImages((prev) => prev.filter((img) => img.publicId !== publicId));
    });
  }

  function handleSetCover(publicId: string) {
    startTransition(async () => {
      await setGalleryCover(gallery.id, publicId);
      setImages((prev) => {
        const cover = prev.find((img) => img.publicId === publicId);
        if (!cover) return prev;
        return [cover, ...prev.filter((img) => img.publicId !== publicId)];
      });
    });
  }

  return (
    <AdminModal
      title="Editează galeria"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Închide
          </button>
          <button
            type="submit"
            form="gallery-form-edit"
            disabled={savePending}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {savePending ? "Se salvează..." : "Salvează"}
          </button>
        </>
      }
    >
      <form id="gallery-form-edit" action={saveFormAction} className="flex flex-col gap-3.5">
        <input type="hidden" name="id" value={gallery.id} />
        <GalleryFields defaults={gallery} />
        <Field label="Adaugă fotografii noi (se încarcă doar la Salvează)">
          <FileField name="newImages" accept="image/*" multiple />
        </Field>
        {saveState.status === "error" && (
          <span className="text-xs text-red-600">{saveState.message}</span>
        )}
      </form>

      <div className="border-t border-neutral-200 pt-3.5">
        <span className="text-xs font-medium text-neutral-500">Fotografii</span>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <div key={image.publicId} className="group relative aspect-square overflow-hidden rounded-md">
              <Image src={image.secureUrl} alt="" fill sizes="120px" className="object-cover" />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                  copertă
                </span>
              )}
              <div className="absolute inset-0 flex items-end justify-center gap-1 bg-black/0 p-1 opacity-0 group-hover:bg-black/40 group-hover:opacity-100">
                {index !== 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSetCover(image.publicId)}
                    className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-neutral-900"
                  >
                    Copertă
                  </button>
                )}
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleRemove(image.publicId)}
                  className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-red-600"
                >
                  Șterge
                </button>
              </div>
            </div>
          ))}
        </div>
        {images.length === 0 && (
          <p className="m-0 mt-2 text-xs text-neutral-400">
            Nicio fotografie încă — adaugă mai sus și apasă Salvează.
          </p>
        )}
      </div>
    </AdminModal>
  );
}
