import type { PricingCategory } from "../../../src/lib/db/models";

export interface SeedPricingPackage {
  category: PricingCategory;
  name: string;
  description: string;
  features: string[];
  featured: boolean;
  price: string;
  showPrice: boolean;
}

// Transcribed from Alexandru Ciobanu.dc.html's pricing-photo and
// pricing-video sections. Grouped foto (x3) then foto-video (x3) so the
// seed script's index % 3 gives the correct in-category order. Price
// amounts come from Admin Panel.dc.html's own suggested figures — seeded
// with showPrice: false to match what's live today; toggle per package
// from the admin editor.
export const pricingPackages: SeedPricingPackage[] = [
  {
    category: "foto",
    name: "Pachetul Foto Premium",
    description:
      "Pachetul este destinat mirilor care au evenimente mici dar care nu vor sa faca rabat la caliatea amintirilor lor.",
    features: [
      "Un fotograf",
      "Fotografii nelimitat - minim 1000",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: false,
    price: "1.000 €",
    showPrice: false,
  },
  {
    category: "foto",
    name: "Pachetul Foto Top",
    description:
      "Cel mai vândut pachet foto. Pachetul este destinat mirilor care au un eveniment complex si nu vor sa piarda nici un moment din ziua nuntii lor.",
    features: [
      "Un fotograf",
      "Fotografii nelimitat - minim 1500",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: true,
    price: "1.500 €",
    showPrice: false,
  },
  {
    category: "foto",
    name: "Pachetul Foto Exclusiv",
    description:
      "Pachetul foto complet. Se adresează mirilor care vor servicii cu opțiuni complete incluse.",
    features: [
      "Doi fotografi",
      "Fotografii nelimitat - minim 1500",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: false,
    price: "1.900 €",
    showPrice: false,
  },
  {
    category: "foto-video",
    name: "Pachetul Foto Video Premium",
    description:
      "Pachetul este destinat mirilor care au evenimente mici dar care nu vor sa faca rabat la caliatea amintirilor lor.",
    features: [
      "Un fotograf",
      "Un videograf",
      "Fotografii nelimitat - minim 1000",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: false,
    price: "1.800 €",
    showPrice: false,
  },
  {
    category: "foto-video",
    name: "Pachetul Foto Video Top",
    description:
      "Cel mai vândut pachet foto video. Pachetul este destinat mirilor care au un eveniment complex si nu vor sa piarda nici un moment din ziua nuntii lor.",
    features: [
      "Un fotograf",
      "Un videograf",
      "Un asistent foto/video",
      "Fotografii nelimitat - minim 1500",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: true,
    price: "2.500 €",
    showPrice: false,
  },
  {
    category: "foto-video",
    name: "Pachetul Foto Video Exclusiv",
    description:
      "Pachetul foto video complet. Se adresează mirilor care vor servicii cu opțiuni complete incluse.",
    features: [
      "Fotograf principal",
      "Fotograf secund",
      "Doi videografi",
      "Fotografii nelimitat - minim 1500",
      "Toate fotografiile editate",
      "Galerie on-line",
    ],
    featured: false,
    price: "3.300 €",
    showPrice: false,
  },
];
