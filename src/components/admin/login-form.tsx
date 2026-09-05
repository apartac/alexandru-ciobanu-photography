"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const invalid = state.status === "error";

  return (
    <form
      action={formAction}
      className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-8 shadow-sm"
    >
      <h1 className="text-base font-semibold text-neutral-900">Acces admin</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Introdu parola pentru a continua.
      </p>

      <div className="mt-4">
        <input
          type="password"
          name="password"
          placeholder="Parolă"
          autoFocus
          className={`w-full rounded-md border px-3 py-2 text-sm text-neutral-900 outline-none focus:ring-2 focus:ring-neutral-900/10 ${
            invalid ? "border-red-400" : "border-neutral-300"
          }`}
        />
        {invalid && (
          <span className="mt-1.5 block text-xs text-red-600">
            {state.message ?? "Parolă incorectă."}
          </span>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-2.5">
        <Link
          href="/"
          className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Anulează
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {pending ? "..." : "Intră"}
        </button>
      </div>
    </form>
  );
}
