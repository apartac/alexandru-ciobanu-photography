"use server";

import { renderToBuffer } from "@react-pdf/renderer";
import { requireAdmin } from "@/lib/auth/require-admin";
import { checkAdminRateLimit } from "@/lib/rate-limit";
import { PackagePdfInputSchema, type PackagePdfInputData } from "@/lib/validation/pricing";
import { PackagePdfDocument } from "@/lib/pdf/package-pdf";
import { slugify } from "@/lib/slugify";

export interface GeneratePackagePdfResult {
  status: "success" | "error";
  message?: string;
  base64?: string;
  filename?: string;
}

// Renders from whatever the admin currently has open in the matrix editor —
// including unsaved edits — rather than re-reading the package from Mongo,
// so the button works immediately on a new/just-edited package without
// forcing a save first.
export async function generatePackagePdf(input: PackagePdfInputData): Promise<GeneratePackagePdfResult> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("pricing-pdf");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = PackagePdfInputSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Date invalide." };
  }

  const buffer = await renderToBuffer(<PackagePdfDocument {...parsed.data} />);

  return {
    status: "success",
    base64: buffer.toString("base64"),
    filename: `${slugify(parsed.data.name)}.pdf`,
  };
}
