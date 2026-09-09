"use client";

import { useActionState, useState, useTransition } from "react";
import {
  saveVideoItem,
  deleteVideoItem,
  reorderVideoItems,
  type VideoItemFormState,
} from "./actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";

export interface ClientVideoItem {
  id: string;
  title: string;
  embedCode: string;
}

const initialState: VideoItemFormState = { status: "idle" };

export function VideoPortfolioManager({ items: initialItems }: { items: ClientVideoItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [orderDirty, setOrderDirty] = useState(false);
  const [isSavingOrder, startSaveOrderTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ClientVideoItem | "new" | null>(null);

  function move(index: number, direction: -1 | 1) {
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setOrderDirty(true);
  }

  function handleSaveOrder() {
    startSaveOrderTransition(async () => {
      await reorderVideoItems(items.map((i) => i.id));
      setOrderDirty(false);
    });
  }

  function handleDelete(id: string, title: string) {
    if (!confirm(`Ștergi video-ul „${title}”?`)) return;
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deleteVideoItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setDeletingId(null);
    });
  }

  function handleSaved(saved: ClientVideoItem) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      return exists ? prev.map((i) => (i.id === saved.id ? saved : i)) : [...prev, saved];
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-neutral-500">
          Video-urile afișate în pagina Portofoliu Video. Fiecare intrare e un cod de embed lipit
          din contul VidFlow (secțiunea „Embed on Website” a galeriei video).
        </p>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="shrink-0 rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Adaugă video
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-140 text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs text-neutral-500">
              <th className="px-4 py-2.5 font-medium">Titlu</th>
              <th className="px-4 py-2.5 font-medium">Cod de embed</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-medium whitespace-nowrap text-neutral-900">{item.title}</td>
                <td className="max-w-100 truncate px-4 py-3 text-neutral-500">{item.embedCode}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                    className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="ml-1 rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"
                  >
                    Editează
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting && deletingId === item.id}
                    onClick={() => handleDelete(item.id, item.title)}
                    className="ml-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Șterge
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-neutral-400">
                  Niciun video încă.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={!orderDirty || isSavingOrder}
            onClick={handleSaveOrder}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
          >
            {isSavingOrder ? "Se salvează..." : "Salvează ordinea"}
          </button>
        </div>
      )}

      {editing === "new" && (
        <VideoItemForm onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
      {editing !== null && editing !== "new" && (
        <VideoItemForm key={editing.id} item={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </>
  );
}

function VideoItemForm({
  item,
  onClose,
  onSaved,
}: {
  item?: ClientVideoItem;
  onClose: () => void;
  onSaved: (item: ClientVideoItem) => void;
}) {
  const [state, formAction, pending] = useActionState(saveVideoItem, initialState);
  const [title, setTitle] = useState(item?.title ?? "");
  const [embedCode, setEmbedCode] = useState(item?.embedCode ?? "");

  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.status === "success" && state.saved) {
      onSaved(state.saved);
      onClose();
    }
  }

  return (
    <AdminModal
      title={item ? "Editează video" : "Video nou"}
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
            form="video-item-form"
            disabled={pending}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {pending ? "Se salvează..." : "Salvează"}
          </button>
        </>
      }
    >
      <form id="video-item-form" action={formAction} className="flex flex-col gap-3.5">
        {item && <input type="hidden" name="id" value={item.id} />}
        <input type="hidden" name="title" value={title} />
        <input type="hidden" name="embedCode" value={embedCode} />
        <Field label="Titlu">
          <ExpandableField label="Titlu" value={title} onChange={setTitle} required />
        </Field>
        <Field label="Cod de embed (din „Embed on Website” — VidFlow)">
          <ExpandableField
            label="Cod de embed"
            value={embedCode}
            onChange={setEmbedCode}
            multiline
            rows={10}
            required
            monospace
            placeholder="Lipește aici codul de embed generat de VidFlow pentru acest video."
          />
        </Field>
        {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
      </form>
    </AdminModal>
  );
}
