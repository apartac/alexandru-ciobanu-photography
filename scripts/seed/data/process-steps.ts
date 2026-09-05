export interface SeedProcessStep {
  step: "01" | "02" | "03" | "04";
  title: string;
  description: string;
}

// "Cum lucrăm" — identical on both pricing pages in the mockup, modeled
// here as one shared sequence rather than duplicated per category.
export const processSteps: SeedProcessStep[] = [
  {
    step: "01",
    title: "Contact",
    description:
      "Îmi scrii data și tipul evenimentului. Verific disponibilitatea și îți răspund în cel mult două zile.",
  },
  {
    step: "02",
    title: "Pachetul potrivit",
    description:
      "Stabilim împreună pachetul care se potrivește evenimentului tău, iar un avans de 25% reține data.",
  },
  {
    step: "03",
    title: "Ziua evenimentului",
    description:
      "Sunt prezent discret, fără a rearanja sala sau a întrerupe momentele importante.",
  },
  {
    step: "04",
    title: "Livrare",
    description:
      "Primești o galerie online cu toate fotografiile editate, în termenul stabilit pentru pachetul ales.",
  },
];
