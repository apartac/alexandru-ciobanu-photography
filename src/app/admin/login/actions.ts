"use server";

import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE_NAME,
  MAX_AGE_SECONDS,
  createSessionCookieValue,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export interface LoginState {
  status: "idle" | "error";
  message?: string;
}

function passwordsMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const ip = await getClientIdentifier();
  const { allowed, retryAfterSeconds } = await checkRateLimit("login", ip, {
    limit: 5,
    windowSeconds: 300,
  });
  if (!allowed) {
    return {
      status: "error",
      message: `Prea multe încercări. Încearcă din nou peste ${Math.ceil(retryAfterSeconds / 60)} minute.`,
    };
  }

  const password = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected || !passwordsMatch(password, expected)) {
    return { status: "error" };
  }

  const store = await cookies();
  store.set(COOKIE_NAME, createSessionCookieValue(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });

  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  redirect("/admin/login");
}
