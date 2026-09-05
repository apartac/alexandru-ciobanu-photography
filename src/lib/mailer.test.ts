import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSendMail = vi.fn();
const mockCreateTransport = vi.fn().mockReturnValue({ sendMail: mockSendMail });

vi.mock("nodemailer", () => ({
  default: { createTransport: (...args: unknown[]) => mockCreateTransport(...args) },
}));

import { sendContactNotification } from "./mailer";

const PAYLOAD = {
  name: "Ioana Popescu",
  email: "ioana@example.com",
  phone: "0712345678",
  eventDate: "2026-06-01",
  message: "Vrem sa discutam despre nunta noastra.",
};

const ENV_KEYS = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "SMTP_USER",
  "SMTP_PASS",
  "SMTP_FROM",
  "CONTACT_NOTIFY_TO",
] as const;

beforeEach(() => {
  mockSendMail.mockReset();
  mockCreateTransport.mockClear();
  for (const key of ENV_KEYS) delete process.env[key];
});

describe("sendContactNotification", () => {
  it("throws when CONTACT_NOTIFY_TO is missing", async () => {
    process.env.SMTP_HOST = "smtp.example.com";
    process.env.SMTP_USER = "user";
    process.env.SMTP_PASS = "pass";
    await expect(sendContactNotification(PAYLOAD)).rejects.toThrow(
      /CONTACT_NOTIFY_TO/,
    );
  });

  it("throws when SMTP credentials are missing", async () => {
    process.env.CONTACT_NOTIFY_TO = "alexandru@example.com";
    await expect(sendContactNotification(PAYLOAD)).rejects.toThrow(/SMTP_/);
  });

  it("sends the notification with the visitor set as replyTo", async () => {
    process.env.SMTP_HOST = "smtp.example.com";
    process.env.SMTP_PORT = "587";
    process.env.SMTP_USER = "user";
    process.env.SMTP_PASS = "pass";
    process.env.SMTP_FROM = "no-reply@example.com";
    process.env.CONTACT_NOTIFY_TO = "alexandru@example.com";

    await sendContactNotification(PAYLOAD);

    expect(mockCreateTransport).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp.example.com", auth: { user: "user", pass: "pass" } }),
    );

    expect(mockSendMail).toHaveBeenCalledTimes(1);
    const sent = mockSendMail.mock.calls[0][0];
    expect(sent.to).toBe("alexandru@example.com");
    expect(sent.replyTo).toBe(PAYLOAD.email);
    expect(sent.from).toBe("no-reply@example.com");
    expect(sent.subject).toContain(PAYLOAD.name);
    expect(sent.text).toContain(PAYLOAD.message);
    expect(sent.text).toContain(PAYLOAD.eventDate);
    expect(sent.text).toContain(PAYLOAD.phone);
  });

  it("falls back to SMTP_USER as the from address when SMTP_FROM isn't set", async () => {
    process.env.SMTP_HOST = "smtp.example.com";
    process.env.SMTP_USER = "user@example.com";
    process.env.SMTP_PASS = "pass";
    process.env.CONTACT_NOTIFY_TO = "alexandru@example.com";

    await sendContactNotification(PAYLOAD);

    expect(mockSendMail.mock.calls[0][0].from).toBe("user@example.com");
  });
});
