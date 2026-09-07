"use client";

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
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-lg bg-white shadow-lg">
        <div className="px-7 pt-7 text-base font-semibold text-neutral-900">{title}</div>
        {/* Only this middle section scrolls — title and footer (with the
            Salvează/Anulează buttons) stay put so long content never pushes
            them off-screen. */}
        <div className="mt-4 flex flex-col gap-4 overflow-y-auto px-7">{children}</div>
        <div className="mt-4 flex justify-end gap-2.5 px-7 pb-7">{footer}</div>
      </div>
    </div>
  );
}
