import { create } from "zustand";

import type { DirectionId } from "@/content/directions";
import type { LanguageId } from "@/content/languages";

interface SelectionState {
  languageId: LanguageId | null;
  directionId: DirectionId | null;
  /** Selecting the current choice again clears it. */
  toggleLanguage: (id: LanguageId) => void;
  toggleDirection: (id: DirectionId) => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  languageId: null,
  directionId: null,
  toggleLanguage: (id) => set((state) => ({ languageId: state.languageId === id ? null : id })),
  toggleDirection: (id) => set((state) => ({ directionId: state.directionId === id ? null : id })),
}));
