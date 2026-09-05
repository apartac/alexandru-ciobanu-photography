"use client";

import { useState, type ReactNode } from "react";

export function MobileMenuToggle({
  menuLabel,
  children,
}: {
  menuLabel: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={menuLabel}
        aria-expanded={open}
        className="absolute top-1/2 right-6 z-210 flex h-8.5 w-8.5 -translate-y-1/2 flex-col items-center justify-center gap-1.25 border-0 bg-transparent p-0 lg:hidden"
      >
        <span
          className={`block h-px w-5.5 bg-fg transition-transform ${open ? "translate-y-0.75 rotate-45" : ""}`}
        />
        <span
          className={`block h-px w-5.5 bg-fg transition-transform ${open ? "-translate-y-0.75 -rotate-45" : ""}`}
        />
      </button>
      <div
        className={`fixed inset-0 z-90 flex-col bg-bg ${open ? "flex" : "hidden"}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).tagName === "A") setOpen(false);
        }}
      >
        {children}
      </div>
    </>
  );
}
