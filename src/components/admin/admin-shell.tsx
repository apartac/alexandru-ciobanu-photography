"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { logout } from "@/app/admin/login/actions";
import { SidebarNav } from "./sidebar-nav";
import { TopnavTitle } from "./topnav-title";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2.5 px-2 pt-2 pb-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 font-script text-base text-white">
          A
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] font-semibold">Alexandru Ciobanu</span>
          <span className="text-[11px] text-neutral-500">Panou admin</span>
        </div>
      </div>

      <div className="px-2.5 pb-1.5 text-[11px] font-medium tracking-wide text-neutral-400 uppercase">
        Conținut
      </div>
      <SidebarNav onNavigate={onNavigate} />

      <div className="mt-auto pt-3">
        <div className="mb-3 h-px bg-neutral-200" />
        <form action={logout}>
          <button
            type="submit"
            className="w-full rounded-md px-2.5 py-2 text-left text-sm text-neutral-500 hover:bg-neutral-100"
          >
            Ieși din panou
          </button>
        </form>
      </div>
    </>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-neutral-50 text-neutral-900">
      {/* Desktop sidebar — always visible from lg up. */}
      <aside className="hidden h-full w-60 shrink-0 flex-col overflow-auto border-r border-neutral-200 bg-white p-2 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar — an overlay drawer toggled by the hamburger button
          below, closed on backdrop click or on picking a nav link. */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-full w-72 max-w-[80vw] flex-col overflow-auto bg-white p-2 shadow-xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex flex-shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-4 py-3.5 lg:gap-4 lg:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Deschide meniul"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-neutral-600 hover:bg-neutral-100 lg:hidden"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
          <TopnavTitle />
          <Link href="/" className="shrink-0 text-[13px] text-neutral-500 hover:underline">
            Vezi site-ul →
          </Link>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-4 py-6 lg:px-10 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
