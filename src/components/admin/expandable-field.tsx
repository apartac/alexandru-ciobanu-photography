"use client";

import { useId, useState } from "react";
import { AdminModal } from "./admin-modal";
import { fieldInputClass } from "./field";

// A single-line admin input is cramped to type into, especially on mobile
// where the keyboard covers half the screen right over a ~40px field. This
// renders as a button showing the current value; tapping it opens a proper
// full-size editor in a modal instead of typing in place.
export function ExpandableField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 6,
  maxLength,
  required = false,
  helperText,
  monospace = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  required?: boolean;
  helperText?: string;
  monospace?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const formId = useId();
  const isEmpty = value.trim().length === 0;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
        className={`${fieldInputClass} block w-full truncate text-left ${
          required && isEmpty ? "border-red-300" : ""
        }`}
      >
        {isEmpty ? (
          <span className="text-neutral-400">{placeholder ?? "Adaugă..."}</span>
        ) : (
          <span className={`text-neutral-900 ${monospace ? "font-mono text-xs" : ""}`}>{value}</span>
        )}
      </button>

      {editing && (
        <AdminModal
          title={label}
          onClose={() => setEditing(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Anulează
              </button>
              <button
                type="submit"
                form={formId}
                className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
              >
                Salvează
              </button>
            </>
          }
        >
          <form
            id={formId}
            onSubmit={(e) => {
              e.preventDefault();
              // React bubbles synthetic events through the *React* tree, not
              // the DOM tree — even though AdminModal portals this form's
              // markup out to document.body, this component can still be a
              // React child of an outer <form> (e.g. editing "Nume" inside
              // the pricing package modal), and without stopPropagation
              // this submit was also reaching that outer form's onSubmit,
              // saving/closing it too.
              e.stopPropagation();
              onChange(draft);
              setEditing(false);
            }}
            className="flex flex-col gap-3.5"
          >
            {helperText && <p className="m-0 text-xs text-neutral-500">{helperText}</p>}
            {multiline ? (
              <textarea
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={rows}
                maxLength={maxLength}
                placeholder={placeholder}
                className={`${fieldInputClass} resize-none ${monospace ? "font-mono text-xs" : ""}`}
              />
            ) : (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={maxLength}
                placeholder={placeholder}
                className={fieldInputClass}
              />
            )}
          </form>
        </AdminModal>
      )}
    </>
  );
}
