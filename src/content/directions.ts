import type { LanguageId } from "./languages";

export type DirectionId = "web" | "mobile" | "data" | "games" | "backend" | "devops";

export interface Direction {
  id: DirectionId;
  glow: string;
  languages: LanguageId[];
}

export const directions: Direction[] = [
  { id: "web", glow: "oklch(0.72 0.17 255)", languages: ["javascript", "typescript"] },
  { id: "mobile", glow: "oklch(0.72 0.19 330)", languages: ["kotlin", "swift"] },
  { id: "data", glow: "oklch(0.76 0.15 165)", languages: ["python"] },
  { id: "games", glow: "oklch(0.72 0.19 35)", languages: ["cpp", "rust"] },
  { id: "backend", glow: "oklch(0.76 0.12 215)", languages: ["go", "python"] },
  { id: "devops", glow: "oklch(0.7 0.19 290)", languages: ["go", "rust"] },
];
