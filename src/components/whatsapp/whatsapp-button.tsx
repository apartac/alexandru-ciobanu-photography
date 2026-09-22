"use client";

import { useSyncExternalStore } from "react";
import {
  getLightboxOpenServerSnapshot,
  getLightboxOpenSnapshot,
  subscribeLightboxOpen,
} from "@/components/lightbox/lightbox-visibility";

// Fixed bottom-right, stays put while scrolling — opens a WhatsApp chat
// with the real business number. wa.me links use the international number
// with no "+", spaces, or leading 0. The number is a prop (not a local
// constant) so it always matches the admin-editable business phone shown
// elsewhere on the site (footer, contact page) rather than risking drift
// between two copies of the same number.
export function WhatsAppButton({ phoneE164 }: { phoneE164: string }) {
  // Hidden while a Lightbox is open (see lightbox-visibility.ts) — a real
  // conditional `return null`, not a CSS rule, so there's no risk of it
  // losing to this component's own inline styles.
  const lightboxOpen = useSyncExternalStore(
    subscribeLightboxOpen,
    getLightboxOpenSnapshot,
    getLightboxOpenServerSnapshot,
  );
  if (lightboxOpen) return null;

  const whatsappNumber = phoneE164.replace(/\D/g, "");

  return (
    <a
      href={`https://wa.me/${whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Scrie pe WhatsApp"
      // Every visual property below is inline, not a Tailwind class
      // (including the arbitrary-value ones like bg-[#25D366]) — this exact
      // button has repeatedly rendered with utilities missing on a real
      // phone (position, then the green background) even after clean
      // rebuilds. Inline style is the browser's own CSS, not dependent on
      // Tailwind having generated/loaded a rule for it, so it removes that
      // whole failure mode entirely.
      style={{
        position: "fixed",
        bottom: 34,
        right: 24,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 56,
        height: 56,
        borderRadius: "9999px",
        backgroundColor: "#25D366",
        color: "#fff",
        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.35)",
      }}
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.358.101 11.94c0 2.104.548 4.156 1.588 5.967L0 24l6.335-1.662a11.888 11.888 0 0 0 5.71 1.455h.005c6.582 0 11.94-5.358 11.943-11.94 0-3.19-1.24-6.19-3.473-8.404" />
      </svg>
    </a>
  );
}
