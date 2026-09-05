import nodemailer from "nodemailer";

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Missing SMTP_* environment variables");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export interface ContactNotification {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  message: string;
}

export async function sendContactNotification(payload: ContactNotification) {
  const to = process.env.CONTACT_NOTIFY_TO;
  if (!to) throw new Error("Missing CONTACT_NOTIFY_TO environment variable");

  const transport = getTransport();
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    replyTo: payload.email,
    subject: `Mesaj nou de contact — ${payload.name}`,
    text: [
      `Nume: ${payload.name}`,
      `Email: ${payload.email}`,
      `Telefon: ${payload.phone}`,
      `Data eveniment: ${payload.eventDate}`,
      "",
      payload.message,
    ].join("\n"),
  });
}
