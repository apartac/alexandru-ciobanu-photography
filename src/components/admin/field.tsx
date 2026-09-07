import type { ReactNode } from "react";

export const fieldInputClass =
  "rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none focus:ring-2 focus:ring-neutral-900/10";

// Sized for a dense table cell (the pricing matrix editor) rather than a
// full-width form field.
export const compactFieldInputClass =
  "w-full rounded border border-neutral-300 px-1.5 py-1 text-xs text-neutral-900 outline-none focus:ring-1 focus:ring-neutral-900/10";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}
