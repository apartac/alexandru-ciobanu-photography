import type { ObjectId } from "mongodb";

export interface Photo {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
}

export interface Article {
  _id: ObjectId;
  slug: string;
  date: Date;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  coverImage: Photo;
  createdAt: Date;
}

export interface Gallery {
  _id: ObjectId;
  slug: string;
  order: number;
  title: string;
  category: string;
  location: string;
  images: Photo[];
}

// A single embed pasted from an external video-hosting account (VidFlow) —
// stored as opaque HTML rather than modeled per-field, since the exact embed
// markup (iframe vs script, attributes) is controlled by that external
// service and may change over time; this site only needs to keep whatever
// snippet the admin pastes and render it back out.
export interface VideoItem {
  _id: ObjectId;
  order: number;
  title: string;
  embedCode: string;
}

export type TestimonialPlacement = "home" | "work";

export interface Testimonial {
  _id: ObjectId;
  text: string;
  author: string;
  placement: TestimonialPlacement;
  order: number;
}

export type PricingCategory = "foto" | "foto-video";

// A row is shared across every package in its category (e.g. "Al doilea
// fotograf", "Album foto cadou") so that what a package does NOT include can
// be shown explicitly (as a dash) instead of just missing — see
// PricingPackage.features below, which is sparse: an entry exists only for a
// row the package actually includes.
export interface PricingFeatureRow {
  _id: ObjectId;
  category: PricingCategory;
  order: number;
  label: string;
}

export interface PricingFeatureStatus {
  rowId: ObjectId;
  note?: string; // tier-specific detail, e.g. "minim 1500 fotografii"
}

export interface PricingPackage {
  _id: ObjectId;
  category: PricingCategory;
  order: number;
  name: string;
  description: string;
  features: PricingFeatureStatus[]; // one entry per INCLUDED row only
  featured: boolean;
  price: string;
  showPrice: boolean;
}

export interface ProcessStep {
  _id: ObjectId;
  step: "01" | "02" | "03" | "04";
  title: string;
  description: string;
  order: number;
}

// Discriminates one shared "photos" collection into independently-editable
// groups — the same shape `PricingPackage.category` uses. Each hero slot
// feeds one specific page's background slideshow (3 photos each, matching
// CrossfadeSlideshow's every real call site) — every page gets its own slot,
// none shared, so editing one page's photos never touches another's;
// "mosaic-home" is unbounded. Position within a slot is meaningful (it's the
// display order), but which slot a photo belongs to is explicit instead of
// inferred from a global array index.
export type PhotoSlot =
  | "hero-home"
  | "hero-fotovideo"
  | "hero-about"
  | "hero-journal"
  | "portrait-about"
  | "hero-portfolio"
  | "hero-photo"
  | "hero-video-portfolio"
  | "mosaic-home";

export const PHOTO_SLOTS = [
  "hero-home",
  "hero-fotovideo",
  "hero-about",
  "hero-journal",
  "portrait-about",
  "hero-portfolio",
  "hero-photo",
  "hero-video-portfolio",
  "mosaic-home",
] as const satisfies readonly PhotoSlot[];

// Enforced in the admin action layer, not the Mongo schema — "portrait-about"
// is modeled identically to every other slot (same collection, same shape),
// just capped at 1 so the site's single-photo portrait spot can't silently
// end up with several.
export const SLOT_MAX_PHOTOS: Partial<Record<PhotoSlot, number>> = {
  "portrait-about": 1,
};

// Singleton document (fixed string _id, always "site") — a place for the
// handful of values that are neither a list of records nor per-page copy,
// just a single admin-editable number/flag shared across the site. Starts
// with the one the pricing pages need (the year shown in "Pachete foto
// pentru <year>"); getPricingYear falls back to DEFAULT_PRICING_YEAR before
// this document exists at all, so no migration/seed is required.
export interface SiteSettings {
  _id: "site";
  pricingYear: number;
}

export interface Contact {
  _id: ObjectId;
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  message: string;
  createdAt: Date;
}
