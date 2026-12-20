import { create } from "zustand";

import { en } from "@/content/locales/en";
import { ru, type Dictionary } from "@/content/locales/ru";

export const dictionaries = { ru, en } satisfies Record<string, Dictionary>;
export type Locale = keyof typeof dictionaries;
export const defaultLocale: Locale = "ru";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: defaultLocale,
  setLocale: (locale) => set({ locale }),
}));

/** Returns the dictionary of the active locale. */
export function useT(): Dictionary {
  const locale = useLocaleStore((state) => state.locale);
  return dictionaries[locale];
}

/** Dictionary for code that runs outside React (route head(), etc.). */
export const getDictionary = (locale: Locale = defaultLocale): Dictionary => dictionaries[locale];

/** Fills {placeholders} in a dictionary string. */
export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** Groups thousands with a non-breaking space; identical on server and client. */
export function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
}
