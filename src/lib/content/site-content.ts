export interface SiteContent {
  nav: {
    home: string;
    portfolio: string;
    videoPortfolio: string;
    about: string;
    photo: string;
    photoVideo: string;
    journal: string;
    contact: string;
    logoTitle: string;
    logoSubtitle: string;
    toggleTheme: string;
    menu: string;
  };
  footer: {
    tagline: string;
    navigate: string;
    contact: string;
    follow: string;
    address: string;
  };
  home: {
    heroTitleLines: string[];
    intro: string;
    allGalleries: string;
    packagesEyebrow: string;
    packagesTitle: string;
    photoPackageDescription: string;
    photoVideoPackageDescription: string;
    viewPackages: string;
  };
  about: {
    heroSubtitle: string;
    heroBandTitle: string;
    heroBandLine1: string;
    heroBandLine2: string;
    forMoreThan: string;
    years: string;
    photographEvents: string;
    capturingTitle: string;
    capturingParagraph1: string;
    capturingParagraph2: string;
    capturingParagraph3: string;
    forCouples: string;
    honestImages: string;
    bioParagraph: string;
    goodFitTitle: string;
    goodFitParagraph: string;
    startConversation: string;
    portraitAlt: string;
  };
  work: {
    heroSubtitle: string;
    loadMore: string;
    backToPortfolio: string;
  };
  videoPortfolio: {
    heroSubtitle: string;
  };
  journal: {
    heroSubtitle: string;
  };
  article: {
    backToJournal: string;
    checkAvailability: string;
  };
  pricing: {
    cta: string;
  };
  contact: {
    title: string;
    intro: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    eventDateLabel: string;
    messageLabel: string;
    submit: string;
    submitting: string;
    thankYou: string;
    error: string;
  };
  seo: {
    siteDescription: string;
    altFallback: string;
    home: { description: string };
    about: { description: string };
    portfolio: { description: string };
    videoPortfolio: { description: string };
    foto: { description: string };
    fotoVideo: { description: string };
    journal: { description: string };
    gallery: { descriptionSuffix: string };
    googleSiteVerification: string;
  };
}
