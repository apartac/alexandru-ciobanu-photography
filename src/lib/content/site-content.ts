// Static, compile-time copy: navigation, buttons/links, form labels,
// aria-labels, SEO/meta and structured-data identity fields — UI chrome and
// technical text with no direct "content" impact for a visitor, so it isn't
// exposed in the admin's text editor (see src/lib/content/editable-content.ts
// for the fields that are). Kept here, centralized, so it isn't duplicated
// as inline literals across files.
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
    navigate: string;
    contact: string;
    follow: string;
  };
  home: {
    allGalleries: string;
    viewPackages: string;
  };
  about: {
    startConversation: string;
  };
  work: {
    loadMore: string;
    backToPortfolio: string;
  };
  article: {
    backToJournal: string;
    checkAvailability: string;
  };
  pricing: {
    cta: string;
  };
  contact: {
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
  // Business identity used in structured data (JSON-LD) — not shown to
  // visitors directly, so kept static rather than admin-editable. The
  // contact details visitors actually see (email/phone) live in
  // EditableContent["business"] instead.
  business: {
    name: string;
    personName: string;
    jobTitle: string;
    addressLocality: string;
    addressRegion: string;
    addressCountry: string;
    socialLinks: { label: string; url: string }[];
  };
}
