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
      <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg bg-white p-7 shadow-lg">
        <div className="text-base font-semibold text-neutral-900">{title}</div>
        {children}
        <div className="mt-2 flex justify-end gap-2.5">{footer}</div>
      </div>
    </div>
  );
}
