"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { updateProcessStep } from "@/lib/db/process-steps";
import { ProcessStepsFormSchema } from "@/lib/validation/process-step";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface ProcessStepsFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function saveProcessSteps(
  _prevState: ProcessStepsFormState,
  formData: FormData,
): Promise<ProcessStepsFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("process-steps");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const raw = formData.get("payload");
  if (typeof raw !== "string") {
    return { status: "error", message: "Date lipsă." };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { status: "error", message: "Date invalide." };
  }

  const parsed = ProcessStepsFormSchema.safeParse(json);
  if (!parsed.success) {
    return { status: "error", message: "Verifică datele introduse." };
  }

  await Promise.all(
    parsed.data.steps.map((step) =>
      updateProcessStep(step.id, { title: step.title, description: step.description }),
    ),
  );

  revalidatePath("/admin/process-steps");
  revalidatePath("/foto");
  revalidatePath("/foto-video");
  return { status: "success" };
}
