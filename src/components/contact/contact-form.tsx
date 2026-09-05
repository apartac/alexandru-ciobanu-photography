"use client";

import { useActionState } from "react";
import { submitContact, type ContactFormState } from "@/app/(site)/contact/actions";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const initialState: ContactFormState = { status: "idle" };

const fieldClass =
  "border-0 border-b border-border4 bg-transparent py-2.5 text-base font-light text-fg outline-none";

export function ContactForm({ labels }: { labels: Dictionary["contact"] }) {
  const [state, formAction, pending] = useActionState(submitContact, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <label className="flex flex-col gap-2.25">
        <span className="eyebrow text-muted">{labels.nameLabel}</span>
        <input type="text" name="name" required className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2.25">
        <span className="eyebrow text-muted">{labels.emailLabel}</span>
        <input type="email" name="email" required className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2.25">
        <span className="eyebrow text-muted">{labels.phoneLabel}</span>
        <input type="tel" name="phone" required className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2.25">
        <span className="eyebrow text-muted">{labels.eventDateLabel}</span>
        <input type="date" name="eventDate" required className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2.25">
        <span className="eyebrow text-muted">{labels.messageLabel}</span>
        <textarea name="message" rows={4} required className={`${fieldClass} resize-y`} />
      </label>

      <button type="submit" disabled={pending} className="btn-solid mt-2 self-start disabled:opacity-60">
        {pending ? labels.submitting : labels.submit}
      </button>

      {state.status === "success" && (
        <span className="text-[13px] text-accent">{labels.thankYou}</span>
      )}
      {state.status === "error" && (
        <span className="text-[13px] text-red-400">{state.message ?? labels.error}</span>
      )}
    </form>
  );
}
