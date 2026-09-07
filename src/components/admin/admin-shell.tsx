import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/login/actions";
import { SidebarNav } from "./sidebar-nav";
import { TopnavTitle } from "./topnav-title";

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 flex overflow-hidden bg-neutral-50 text-neutral-900">
      <aside className="flex h-full w-60 flex-shrink-0 flex-col overflow-auto border-r border-neutral-200 bg-white p-2">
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
        <SidebarNav />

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
      </aside>

      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex flex-shrink-0 items-center gap-4 border-b border-neutral-200 bg-white px-6 py-3.5">
          <TopnavTitle />
          <Link href="/" className="text-[13px] text-neutral-500 hover:underline">
            Vezi site-ul →
          </Link>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-10 py-8">{children}</div>
      </div>
    </div>
  );
}
