"use client";

import { useCallback, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const THEME_CHANGE_EVENT = "theme-toggle:change";

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

// Matches the no-flash script's dark default in src/app/layout.tsx.
function getServerSnapshot(): Theme {
  return "dark";
}

function subscribe(callback: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, callback);
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="12" cy="12" r="4.5" />
      <g strokeLinecap="round">
        <line x1="12" y1="1.5" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="22.5" />
        <line x1="1.5" y1="12" x2="4" y2="12" />
        <line x1="20" y1="12" x2="22.5" y2="12" />
        <line x1="4.6" y1="4.6" x2="6.3" y2="6.3" />
        <line x1="17.7" y1="17.7" x2="19.4" y2="19.4" />
        <line x1="4.6" y1="19.4" x2="6.3" y2="17.7" />
        <line x1="17.7" y1="6.3" x2="19.4" y2="4.6" />
      </g>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

// Two instances of this button can be mounted at once (desktop nav + mobile
// overlay); useSyncExternalStore + a shared custom event keeps both in sync
// when either one is clicked, without stashing theme in a context provider.
export function ThemeToggle({
  label,
  bordered = false,
}: {
  label: string;
  bordered?: boolean;
}) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback(() => {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // localStorage unavailable (private mode, blocked storage) — theme just won't persist.
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, [theme]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className={`flex h-8.5 w-8.5 items-center justify-center rounded-full bg-transparent text-fg ${
        bordered ? "border border-border3" : "border-0"
      }`}
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
