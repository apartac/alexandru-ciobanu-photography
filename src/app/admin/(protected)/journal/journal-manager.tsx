"use client";

import { useActionState, useState, useTransition } from "react";
import Image from "next/image";
import { saveArticle, deleteArticle, type ArticleFormState } from "./actions";
import { AdminModal } from "@/components/admin/admin-modal";
import { Field, fieldInputClass } from "@/components/admin/field";
import { FileField } from "@/components/admin/file-field";
import { ExpandableField } from "@/components/admin/expandable-field";

export interface ClientArticle {
  id: string;
  title: string;
  category: string;
  dateInput: string;
  excerpt: string;
  bodyText: string;
  coverImageUrl: string;
}

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const initialState: ArticleFormState = { status: "idle" };

export function JournalManager({ articles }: { articles: ClientArticle[] }) {
  const [editing, setEditing] = useState<ClientArticle | "new" | null>(null);
  const [state, formAction, pending] = useActionState(saveArticle, initialState);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Close the modal once a save succeeds. Setting state during render (not
  // in an effect) here is the pattern React's own docs recommend for
  // reacting to a value change — guarded so it only fires once per new
  // action result, not on every render.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state.status === "success") setEditing(null);
  }

  function handleDelete(id: string, title: string) {
    if (!confirm(`Ștergi articolul „${title}”?`)) return;
    setDeletingId(id);
    startDeleteTransition(async () => {
      await deleteArticle(id);
      setDeletingId(null);
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-neutral-500">
          Articolele afișate în pagina Jurnal.
        </p>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Articol nou
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full min-w-140 text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs text-neutral-500">
              <th className="px-4 py-2.5 font-medium">Titlu</th>
              <th className="px-4 py-2.5 font-medium">Categorie</th>
              <th className="px-4 py-2.5 font-medium">Dată</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
              <tr key={article.id} className="border-b border-neutral-100 last:border-0">
                <td className="max-w-90 px-4 py-3 font-medium whitespace-normal text-neutral-900">
                  {article.title}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                    {article.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  {dateFormatter.format(new Date(article.dateInput))}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing(article)}
                    className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100"
                    title="Editează"
                  >
                    Editează
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting && deletingId === article.id}
                    onClick={() => handleDelete(article.id, article.title)}
                    className="ml-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    title="Șterge"
                  >
                    Șterge
                  </button>
                </td>
              </tr>
            ))}
            {articles.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-400">
                  Niciun articol încă.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <AdminModal
          title={editing === "new" ? "Articol nou" : "Editează articolul"}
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
                form="article-form"
                disabled={pending}
                className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
              >
                {pending ? "Se salvează..." : "Salvează"}
              </button>
            </>
          }
        >
          <form id="article-form" action={formAction} className="flex flex-col gap-3.5">
            {editing !== "new" && <input type="hidden" name="id" value={editing.id} />}

            <ArticleFields defaults={editing === "new" ? undefined : editing} />

            <Field label="Dată">
              <input
                type="date"
                name="date"
                defaultValue={editing === "new" ? "" : editing.dateInput}
                required
                className={fieldInputClass}
              />
            </Field>

            <Field label={editing === "new" ? "Fotografie de copertă" : "Schimbă fotografia de copertă (opțional)"}>
              {editing !== "new" && (
                <Image
                  src={editing.coverImageUrl}
                  alt=""
                  width={120}
                  height={80}
                  className="mb-1.5 h-20 w-30 rounded-md object-cover"
                />
              )}
              <FileField name="cover" accept="image/*" required={editing === "new"} />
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

// The form still submits natively via a Server Action reading FormData
// (saveArticle), so each field's current value rides along as a hidden
// input — only the visible editing UI moved from a plain <input>/<textarea>
// to the tap-to-open-a-modal ExpandableField.
function ArticleFields({
  defaults,
}: {
  defaults?: Pick<ClientArticle, "title" | "category" | "excerpt" | "bodyText">;
}) {
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [category, setCategory] = useState(defaults?.category ?? "");
  const [excerpt, setExcerpt] = useState(defaults?.excerpt ?? "");
  const [bodyText, setBodyText] = useState(defaults?.bodyText ?? "");

  return (
    <>
      <input type="hidden" name="title" value={title} />
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="excerpt" value={excerpt} />
      <input type="hidden" name="bodyText" value={bodyText} />
      <Field label="Titlu">
        <ExpandableField label="Titlu" value={title} onChange={setTitle} required />
      </Field>
      <Field label="Categorie">
        <ExpandableField label="Categorie" value={category} onChange={setCategory} required />
      </Field>
      <Field label="Extras (afișat în listă)">
        <ExpandableField
          label="Extras (afișat în listă)"
          value={excerpt}
          onChange={setExcerpt}
          multiline
          rows={3}
          required
        />
      </Field>
      <Field label="Conținut (un paragraf per rând, separate printr-un rând gol)">
        <ExpandableField
          label="Conținut articolului"
          value={bodyText}
          onChange={setBodyText}
          multiline
          rows={10}
          required
          helperText="Un paragraf per rând, separate printr-un rând gol."
        />
      </Field>
    </>
  );
}
