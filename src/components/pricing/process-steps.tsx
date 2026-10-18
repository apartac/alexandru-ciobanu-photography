import type { ProcessStep } from "@/lib/db/models";

export function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-px bg-border">
      {steps.map((step) => (
        <div key={step._id.toString()} className="flex flex-col gap-3.5 bg-bg px-7.5 py-9">
          <span className="text-[13px] font-normal text-muted">{step.step}</span>
          <span className="text-base font-normal">{step.title}</span>
          <p className="m-0 text-[15.5px] lg:text-[13.5px] leading-[1.7] font-light text-muted">
            {step.description}
          </p>
        </div>
      ))}
    </div>
  );
}
