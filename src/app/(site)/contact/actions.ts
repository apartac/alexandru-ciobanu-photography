"use server";

import { insertContact } from "@/lib/db/contacts";
import { sendContactNotification } from "@/lib/mailer";
import { getLang } from "@/lib/i18n/get-lang";
import { ContactSchema } from "@/lib/validation/contact";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export interface ContactFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function submitContact(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const ip = await getClientIdentifier();
  const { allowed, retryAfterSeconds } = await checkRateLimit("contact", ip, {
    limit: 5,
    windowSeconds: 600,
  });
  if (!allowed) {
    return {
      status: "error",
      message: `Prea multe mesaje trimise. Încearcă din nou peste ${Math.ceil(retryAfterSeconds / 60)} minute.`,
    };
  }

  const parsed = ContactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    eventDate: formData.get("eventDate"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { status: "error" };
  }

  const locale = await getLang();

  // The Mongo write is the record of truth; the email is a best-effort
  // notification — a mail failure must never lose the submission.
  await insertContact({ ...parsed.data, locale });

  try {
    await sendContactNotification(parsed.data);
  } catch (err) {
    console.error("Failed to send contact notification email", err);
  }

  return { status: "success" };
}
