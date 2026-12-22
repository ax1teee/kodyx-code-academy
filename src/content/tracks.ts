import type { Dictionary } from "@/content/locales/ru";

/** The 11 career tracks a course can belong to. */
export type TrackId =
  | "frontend"
  | "backend"
  | "fullstack"
  | "mobile"
  | "datascience"
  | "dataengineer"
  | "gamedev"
  | "devops"
  | "cybersecurity"
  | "embedded"
  | "blockchain";

export interface Track {
  id: TrackId;
  glow: string;
  /** Localised name; keys live in the dictionaries under `catalog.tracks`. */
  nameKey: keyof Dictionary["catalog"]["tracks"];
}

export const tracks: Track[] = [
  { id: "frontend", glow: "oklch(0.72 0.17 255)", nameKey: "frontend" },
  { id: "backend", glow: "oklch(0.76 0.12 215)", nameKey: "backend" },
  { id: "fullstack", glow: "oklch(0.72 0.16 170)", nameKey: "fullstack" },
  { id: "mobile", glow: "oklch(0.72 0.19 330)", nameKey: "mobile" },
  { id: "datascience", glow: "oklch(0.76 0.15 165)", nameKey: "datascience" },
  { id: "dataengineer", glow: "oklch(0.72 0.14 195)", nameKey: "dataengineer" },
  { id: "gamedev", glow: "oklch(0.72 0.19 35)", nameKey: "gamedev" },
  { id: "devops", glow: "oklch(0.7 0.19 290)", nameKey: "devops" },
  { id: "cybersecurity", glow: "oklch(0.66 0.19 25)", nameKey: "cybersecurity" },
  { id: "embedded", glow: "oklch(0.7 0.13 130)", nameKey: "embedded" },
  { id: "blockchain", glow: "oklch(0.7 0.15 105)", nameKey: "blockchain" },
];

export const trackById = (id: TrackId): Track | undefined =>
  tracks.find((track) => track.id === id);
