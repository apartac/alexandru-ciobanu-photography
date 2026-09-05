import type { TestimonialPlacement } from "../../../src/lib/db/models";

export interface SeedTestimonial {
  text: string;
  author: string;
  placement: TestimonialPlacement;
}

// Home carousel (this.testimonials) + the Work page's closing quote, which
// the mockup hardcodes separately in markup but is the same kind of content.
export const testimonials: SeedTestimonial[] = [
  {
    text: "Cei mai buni din toate punctele de vedere!!! Recomand cu mare drag! Felicitări pentru profesionalism, calitate, seriozitate, implicare și răbdare! Vă mulțumim pentru tot!",
    author: "Georgiana Tăbârcea",
    placement: "home",
  },
  {
    text: "Am făcut cea mai bună alegere când am decis să colaborăm cu această echipă minunată! Sunt adevărați profesioniști, creativi, răbdători iar calitatea pozelor și a videoclipurilor este uimitoare! Vă mulțumim mult pentru amintirile frumoase!",
    author: "Ana Maria Candet",
    placement: "home",
  },
  {
    text: "Suntem extrem de recunoscători echipei de fotografi pentru că au reușit să surprindă fiecare moment special al nunții noastre într-un mod atât de frumos și natural. Profesionalismul, răbdarea și atenția la detalii s-au văzut în fiecare cadru. Fotografiile sunt absolut superbe, pline de emoție.",
    author: "Cătălina Miruna",
    placement: "home",
  },
  {
    text: "Fotografiile lui Alexandru sunt povestea nunții noastre, nu doar niște poze. Ne-am regăsit exact cum am simțit ziua aceea.",
    author: "Ioana & Vlad",
    placement: "work",
  },
];
