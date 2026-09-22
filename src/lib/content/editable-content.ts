// The subset of site copy that's actually worth exposing in the admin's
// text editor: narrative/descriptive content a visitor reads, not
// navigation, buttons/links, form labels, aria-labels, or SEO/meta
// technical fields — those stay static (src/lib/content/site-content.ts).
export interface EditableContent {
  home: {
    heroTitleLines: string[];
    intro: string;
    packagesEyebrow: string;
    packagesTitle: string;
    photoPackageDescription: string;
    photoVideoPackageDescription: string;
  };
  about: {
    heroSubtitle: string;
    heroBandTitle: string;
    heroBandLine1: string;
    heroBandLine2: string;
    forMoreThan: string;
    yearsCount: string;
    years: string;
    photographEvents: string;
    capturingTitle: string;
    capturingParagraph1: string;
    capturingParagraph2: string;
    capturingParagraph3: string;
    authenticHeadingPart1: string;
    authenticHeadingEmphasis: string;
    authenticHeadingPart2: string;
    forCouples: string;
    honestImages: string;
    coupleNames: string;
    bioParagraph: string;
    goodFitTitle: string;
    goodFitParagraph: string;
    portraitAlt: string;
  };
  work: {
    heroSubtitle: string;
  };
  videoPortfolio: {
    heroSubtitle: string;
  };
  foto: {
    subtitleTemplate: string;
    intro: string;
    processHeading: string;
  };
  fotoVideo: {
    subtitleTemplate: string;
    intro: string;
    processHeading: string;
  };
  journal: {
    heroSubtitle: string;
  };
  contact: {
    title: string;
    intro: string;
  };
  footer: {
    tagline: string;
    address: string;
  };
  business: {
    email: string;
    phoneE164: string;
    phoneDisplay: string;
  };
}

export const DEFAULT_EDITABLE_CONTENT: EditableContent = {
  home: {
    heroTitleLines: ["Scriem povești", "prin fotografie și film"],
    intro:
      "Un eveniment e o seară, câteva ore — și sute de momente care nu se repetă. Stau aproape, nu întrerup și fotografiez ce se întâmplă deja: o privire, lumina de pe scenă, o strângere de mână, oamenii care au venit special pentru asta.",
    packagesEyebrow: "Pachete",
    packagesTitle: "Foto sau foto + video — alege ce ți se potrivește",
    photoPackageDescription:
      "Acoperire foto completă a evenimentului, pentru cei care vor să păstreze fiecare moment în imagini.",
    photoVideoPackageDescription:
      "Foto și video împreună, pentru o poveste completă a zilei tale, din unghiuri diferite.",
  },
  about: {
    heroSubtitle: "Fotografi de evenimente · din 2014",
    heroBandTitle: "Fotografii oneste, făcute să reziste timpului.",
    heroBandLine1: "O echipă",
    heroBandLine2: "cu o pasiune pentru fotografie și film",
    forMoreThan: "De peste",
    yearsCount: "12",
    years: "ani",
    photographEvents: "fotografiem evenimentele pe care oamenii și le amintesc",
    capturingTitle: "Captez momentul",
    capturingParagraph1:
      "Fotografia și filmul de eveniment nu sunt despre o singură poză bine expusă, ci despre o serie de imagini care povestesc întreaga zi. Caut echilibrul între ce se întâmplă de la sine și lumina care îl pune în valoare.",
    capturingParagraph2:
      "Lucrez alături de soția mea, Mădălina, și de echipa noastră, cu același stil documentar: fotografiem de la distanță, fără să regizăm, lăsând oamenii să fie ei înșiși. Când e nevoie, ne implicăm pentru a găsi lumina și cadrul potrivit, mereu cu grijă să păstrăm personalitatea fiecăruia.",
    capturingParagraph3:
      "Am început cu un aparat împrumutat, la nunta unui văr, și am rămas prins de acel fel de a privi lucrurile. Ce caut nu s-a schimbat de atunci: momentul de dinaintea pozei, lumina care schimbă tot, oamenii care nu mă observă.",
    authenticHeadingPart1: "Autentic",
    authenticHeadingEmphasis: "și",
    authenticHeadingPart2: "rafinat",
    forCouples: "Pentru cupluri care prețuiesc prezența, frumusețea și sensul.",
    honestImages:
      "Fac imagini care se simt sincere în momentul lor și la fel de puternice și peste ani.",
    coupleNames: "Alexandru & Mădălina Ciobanu",
    bioParagraph:
      "Fotografiez evenimente în Neamț și în toată țara, împreună cu soția mea, Mădălina, și cu echipa noastră, mereu în căutarea momentului de dinaintea pozei — o privire, lumina de pe scenă, o strângere de mână, oamenii care au venit special pentru asta. Fiecare cuplu și fiecare eveniment e diferit, și la fel sunt și imaginile pe care le facem; nu vrem să dăm nimănui o copie a zilei altcuiva.",
    goodFitTitle: "Suntem potriviți?",
    goodFitParagraph:
      "Lucrăm cu miri și organizatori care vor fotografii oneste — momente care rămân adevărate și peste ani, nu doar o poză bine luminată.",
    portraitAlt: "Portret Alexandru și Mădălina Ciobanu, fotografi de evenimente",
  },
  work: {
    heroSubtitle: "01 — Lucrări alese",
  },
  videoPortfolio: {
    heroSubtitle: "Momente filmate din evenimente reale",
  },
  foto: {
    subtitleTemplate: "Pachete foto pentru {pricingYear}",
    intro:
      "Pachete foto pentru {pricingYear}. Fiecare eveniment e diferit — scrie-mi și facem un pachet potrivit lui.",
    processHeading: "Cum lucrăm",
  },
  fotoVideo: {
    subtitleTemplate: "Pachete foto video pentru {pricingYear}",
    intro:
      "Pachete foto video pentru {pricingYear}. Acoperire completă, cu echipă dedicată pentru imagine și film.",
    processHeading: "Cum lucrăm",
  },
  journal: {
    heroSubtitle: "Sfaturi și povești din spatele camerei.",
  },
  contact: {
    title: "Hai să vorbim despre evenimentul tău",
    intro: "Spune-mi data și despre ce eveniment e vorba. Răspund în cel mult două zile.",
  },
  footer: {
    tagline:
      "Fotografie și videografie eveniment, Roman, Suceava, Iași, Bacău, Piatra Neamț",
    address: "Tămășeni, județul Neamț",
  },
  business: {
    email: "alexandruciobanuphotography@gmail.com",
    phoneE164: "+40736864192",
    phoneDisplay: "+40 736 864 192",
  },
};
