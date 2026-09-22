"use client";

import { useActionState, useState, useTransition } from "react";
import {
  saveTestimonial,
  deleteTestimonial,
  reorderTestimonials,
  type TestimonialFormState,
} from "./actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";
import type { TestimonialPlacement } from "@/lib/db/models";

export interface ClientTestimonial {
  id: string;
  text: string;
  author: string;
}

const initialState: TestimonialFormState = { status: "idle" };

const TABS: { placement: TestimonialPlacement; label: string }[] = [
  { placement: "home", label: "Acasă" },
  { placement: "work", label: "Portofoliu" },
];

export function TestimonialsManager({
  initialHome,
  initialWork,
}: {
  initialHome: ClientTestimonial[];
  initialWork: ClientTestimonial[];
}) {
  const [active, setActive] = useState<TestimonialPlacement>("home");

  return (
    <>
      <div className="mb-5 flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.placement}
            type="button"
            onClick={() => setActive(tab.placement)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium ${
              active === tab.placement
                ? "bg-neutral-900 text-white"
                : "border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Both lists stay mounted (CSS-toggled, not conditionally rendered)
          so switching tabs never discards unsaved edits in the other one. */}
      <div className={active === "home" ? "" : "hidden"}>
        <TestimonialList
          placement="home"
          initialItems={initialHome}
          description="Testimonialele din carusel-ul de pe pagina Acasă. Se schimbă automat pe rând; ordinea de mai jos e ordinea de afișare."
        />
      </div>
      <div className={active === "work" ? "" : "hidden"}>
        <TestimonialList
          placement="work"
          initialItems={initialWork}
          description="Citatele de final de pe pagina Portofoliu. Se schimbă automat pe rând; ordinea de mai jos e ordinea de afișare."
        />
      </div>
    </>
  );
}

function TestimonialList({
  placement,
  initialItems,
  description,
}: {
  placement: TestimonialPlacement;
  initialItems: ClientTestimonial[];
  description: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [orderDirty, setOrderDirty] = useState(false);
  const [isSavingOrder, startSaveOrderTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ClientTestimonial | "new" | null>(null);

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
      await reorderTestimonials(items.map((i) => i.id));
      setOrderDirty(false);
    });
  }

  function handleDelete(id: string, author: string) {
    if (!confirm(`Ștergi testimonialul de la „${author}”?`)) return;
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deleteTestimonial(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setDeletingId(null);
    });
  }

  function handleSaved(saved: ClientTestimonial) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      return exists ? prev.map((i) => (i.id === saved.id ? saved : i)) : [...prev, saved];
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 max-w-140 text-sm text-neutral-500">{description}</p>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="shrink-0 rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Adaugă testimonial
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-140 text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs text-neutral-500">
              <th className="px-4 py-2.5 font-medium">Autor</th>
              <th className="px-4 py-2.5 font-medium">Text</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-medium whitespace-nowrap text-neutral-900">{item.author}</td>
                <td className="max-w-100 truncate px-4 py-3 text-neutral-500">{item.text}</td>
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
                    onClick={() => handleDelete(item.id, item.author)}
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
                  Niciun testimonial încă.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {items.length > 1 && (
        <div className="flex justify-end">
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
        <TestimonialForm placement={placement} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
      {editing !== null && editing !== "new" && (
        <TestimonialForm
          key={editing.id}
          placement={placement}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

function TestimonialForm({
  placement,
  item,
  onClose,
  onSaved,
}: {
  placement: TestimonialPlacement;
  item?: ClientTestimonial;
  onClose: () => void;
  onSaved: (item: ClientTestimonial) => void;
}) {
  const [state, formAction, pending] = useActionState(saveTestimonial, initialState);
  const [text, setText] = useState(item?.text ?? "");
  const [author, setAuthor] = useState(item?.author ?? "");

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
      title={item ? "Editează testimonialul" : "Testimonial nou"}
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
            form="testimonial-form"
            disabled={pending}
            className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {pending ? "Se salvează..." : "Salvează"}
          </button>
        </>
      }
    >
      <form id="testimonial-form" action={formAction} className="flex flex-col gap-3.5">
        {item && <input type="hidden" name="id" value={item.id} />}
        <input type="hidden" name="placement" value={placement} />
        <input type="hidden" name="text" value={text} />
        <input type="hidden" name="author" value={author} />
        <Field label="Autor">
          <ExpandableField label="Autor" value={author} onChange={setAuthor} required />
        </Field>
        <Field label="Text">
          <ExpandableField
            label="Text testimonial"
            value={text}
            onChange={setText}
            multiline
            rows={6}
            required
          />
        </Field>
        {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
      </form>
    </AdminModal>
  );
}
