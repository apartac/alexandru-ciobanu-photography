export interface SeedGallery {
  title: { ro: string; en: string };
  category: { ro: string; en: string };
  location: string;
}

// Transcribed from Alexandru Ciobanu.dc.html (renderVals().galleries).
export const galleries: SeedGallery[] = [
  {
    title: { ro: "Ana & Ștefan", en: "Ana & Ștefan" },
    category: { ro: "Nuntă", en: "Wedding" },
    location: "Săbăoani",
  },
  {
    title: { ro: "Tech Summit Gala", en: "Tech Summit Gala" },
    category: { ro: "Corporate", en: "Corporate" },
    location: "Piatra Neamț",
  },
  {
    title: { ro: "Ioana & Vlad", en: "Ioana & Vlad" },
    category: { ro: "Nuntă", en: "Wedding" },
    location: "Tămășeni",
  },
  {
    title: { ro: "Lansare de carte", en: "Book Launch" },
    category: { ro: "Eveniment", en: "Event" },
    location: "Roman",
  },
  {
    title: { ro: "Diana & Paul", en: "Diana & Paul" },
    category: { ro: "Nuntă", en: "Wedding" },
    location: "Iași",
  },
  {
    title: { ro: "Portret Sofia", en: "Portrait Sofia" },
    category: { ro: "Portret", en: "Portrait" },
    location: "Bicaz",
  },
];
