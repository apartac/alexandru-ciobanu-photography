import { requireAdmin } from "@/lib/auth/require-admin";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function ProtectedAdminLayout({ children }: LayoutProps<"/">) {
  await requireAdmin();
  return <AdminShell>{children}</AdminShell>;
}
