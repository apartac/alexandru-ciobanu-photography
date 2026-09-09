"use client";

import { createPortal } from "react-dom";
import type { ReactNode } from "react";

export function AdminModal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  // Portaled to <body> rather than rendered inline: an ExpandableField can
  // open one of these from inside another form (e.g. editing "Titlu" inside
  // the gallery edit modal's own <form>), and a <form> nested inside another
  // <form> is invalid HTML — browsers handle the nested one unpredictably
  // (its own Salvează button was submitting the OUTER form instead). Porting
  // to <body> keeps this modal's <form> a document-level sibling instead of
  // a descendant of whatever form happened to be open around it.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-lg bg-white shadow-lg">
        <div className="px-5 pt-5 text-base font-semibold text-neutral-900 sm:px-7 sm:pt-7">{title}</div>
        {/* Only this middle section scrolls — title and footer (with the
            Salvează/Anulează buttons) stay put so long content never pushes
            them off-screen. */}
        <div className="mt-4 flex flex-col gap-4 overflow-y-auto px-5 sm:px-7">{children}</div>
        <div className="mt-4 flex justify-end gap-2.5 px-5 pb-5 sm:px-7 sm:pb-7">{footer}</div>
      </div>
    </div>,
    document.body,
  );
}
