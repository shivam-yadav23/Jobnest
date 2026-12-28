import type { LookupItem } from "@/types/job";
import { type Dictionary, en } from "./en";
import { hi } from "./hi";

export type Language = "en" | "hi";
export type { Dictionary };

export const LANGUAGE_COOKIE = "jobnest-lang";
export const dictionaries: Record<Language, Dictionary> = { en, hi };

export function localName(item: LookupItem, language: Language): string {
  return (language === "hi" && item.nameHi) || item.nameEn;
}
