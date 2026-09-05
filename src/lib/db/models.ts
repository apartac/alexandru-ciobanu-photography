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
  title: { ro: string; en: string };
  category: { ro: string; en: string };
  location: string;
  images: Photo[];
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

export interface PricingPackage {
  _id: ObjectId;
  category: PricingCategory;
  order: number;
  name: string;
  description: string;
  features: string[];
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

export interface Contact {
  _id: ObjectId;
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  message: string;
  locale: "ro" | "en";
  createdAt: Date;
}
