// Whether any Lightbox is currently open, kept as one plain value on the
// DOM (not React state/context) and read via useSyncExternalStore — the
// same pattern this codebase already uses for the theme toggle, so two
// unrelated components (Lightbox, WhatsAppButton) can stay in sync without
// wiring a context provider through the tree. A real DOM value plus a
// conditional `return null` in React is also immune to the inline-style-vs-
// stylesheet precedence trap a CSS-only approach hit here.
const LIGHTBOX_CHANGE_EVENT = "lightbox:change";

export function setLightboxOpen(open: boolean): void {
  document.body.dataset.lightboxOpen = open ? "true" : "false";
  window.dispatchEvent(new Event(LIGHTBOX_CHANGE_EVENT));
}

export function subscribeLightboxOpen(callback: () => void): () => void {
  window.addEventListener(LIGHTBOX_CHANGE_EVENT, callback);
  return () => window.removeEventListener(LIGHTBOX_CHANGE_EVENT, callback);
}

export function getLightboxOpenSnapshot(): boolean {
  return document.body.dataset.lightboxOpen === "true";
}

export function getLightboxOpenServerSnapshot(): boolean {
  return false;
}
