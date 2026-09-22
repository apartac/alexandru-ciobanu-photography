import { getProcessSteps } from "@/lib/db/process-steps";
import { ProcessStepsManager, type ClientProcessStep } from "./process-steps-manager";

export default async function AdminProcessStepsPage() {
  const steps = await getProcessSteps();

  const clientSteps: ClientProcessStep[] = steps.map((step) => ({
    id: step._id.toString(),
    step: step.step,
    title: step.title,
    description: step.description,
  }));

  return <ProcessStepsManager initialSteps={clientSteps} />;
}
