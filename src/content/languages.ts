import { languageIconPaths } from "./language-icons";

export type LanguageId = keyof typeof languageIconPaths;

export interface Language {
  id: LanguageId;
  name: string;
  /** Glow colour of the card, readable on both themes. */
  glow: string;
  iconPath: string;
}

const define = (id: LanguageId, name: string, glow: string): Language => ({
  id,
  name,
  glow,
  iconPath: languageIconPaths[id],
});

export const languages: Language[] = [
  define("python", "Python", "oklch(0.7 0.14 245)"),
  define("javascript", "JavaScript", "oklch(0.8 0.16 92)"),
  define("typescript", "TypeScript", "oklch(0.65 0.16 255)"),
  define("go", "Go", "oklch(0.76 0.12 215)"),
  define("rust", "Rust", "oklch(0.7 0.17 45)"),
  define("kotlin", "Kotlin", "oklch(0.66 0.22 300)"),
  define("swift", "Swift", "oklch(0.7 0.19 35)"),
  define("cpp", "C++", "oklch(0.64 0.15 262)"),
];

export const languageById = (id: LanguageId): Language | undefined =>
  languages.find((language) => language.id === id);
