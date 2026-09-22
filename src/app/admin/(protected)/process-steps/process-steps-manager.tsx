"use client";

import { useActionState, useState } from "react";
import { saveProcessSteps, type ProcessStepsFormState } from "./actions";
import { Field } from "@/components/admin/field";
import { ExpandableField } from "@/components/admin/expandable-field";

export interface ClientProcessStep {
  id: string;
  step: string;
  title: string;
  description: string;
}

const initialState: ProcessStepsFormState = { status: "idle" };

export function ProcessStepsManager({ initialSteps }: { initialSteps: ClientProcessStep[] }) {
  const [steps, setSteps] = useState(initialSteps);
  const [state, formAction, pending] = useActionState(saveProcessSteps, initialState);

  function updateStep(id: string, field: "title" | "description", value: string) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  const payload = JSON.stringify({
    steps: steps.map(({ id, title, description }) => ({ id, title, description })),
  });
  const formId = "process-steps-form";

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-sm text-neutral-500">
        Pașii din secțiunea „Cum lucrăm”, afișați identic pe paginile Foto și Foto Video.
      </p>

      {/* Holds only the serialized draft, kept out of the cards below so
          pressing Enter while editing a field never triggers a submit. */}
      <form id={formId} action={formAction}>
        <input type="hidden" name="payload" value={payload} readOnly />
      </form>

      <div className="flex flex-col gap-4">
        {steps.map((step) => (
          <div key={step.id} className="rounded-lg border border-neutral-200 bg-white p-4">
            <div className="mb-3 text-xs font-medium tracking-wide text-neutral-500 uppercase">
              Pasul {step.step}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Titlu">
                <ExpandableField
                  label="Titlu"
                  value={step.title}
                  onChange={(v) => updateStep(step.id, "title", v)}
                  required
                />
              </Field>
              <Field label="Descriere">
                <ExpandableField
                  label="Descriere"
                  value={step.description}
                  onChange={(v) => updateStep(step.id, "description", v)}
                  multiline
                  rows={4}
                  required
                />
              </Field>
            </div>
          </div>
        ))}
        {steps.length === 0 && (
          <div className="rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-neutral-400">
            Niciun pas încă.
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        {state.status === "error" && <span className="text-xs text-red-600">{state.message}</span>}
        {state.status === "success" && <span className="text-xs text-emerald-600">Salvat.</span>}
        <button
          type="submit"
          form={formId}
          disabled={pending}
          className="rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {pending ? "Se salvează..." : "Salvează"}
        </button>
      </div>
    </div>
  );
}
