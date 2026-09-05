import { ro } from "./ro";
import { en } from "./en";
import type { Dictionary } from "./dictionary";
import type { Lang } from "./get-lang";

export type { Dictionary };

export function getDictionary(lang: Lang): Dictionary {
  return lang === "en" ? en : ro;
}
