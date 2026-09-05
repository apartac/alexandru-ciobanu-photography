import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, isValidSessionCookieValue } from "./session";

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return isValidSessionCookieValue(store.get(COOKIE_NAME)?.value);
}

// Called at the top of the protected layout AND at the top of every
// mutating Server Action — Server Actions are directly callable regardless
// of which page rendered them, so gating only the page isn't sufficient.
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
}
