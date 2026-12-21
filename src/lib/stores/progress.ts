import { create } from "zustand";

const STORAGE_KEY = "kodyx-progress";

/** lesson slugs completed per course id, e.g. { python: ["python/first-print"] } */
type ProgressMap = Record<string, string[]>;

function readStorage(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const entries = Object.entries(parsed as Record<string, unknown>).filter(
      (pair): pair is [string, string[]] =>
        Array.isArray(pair[1]) && pair[1].every((item) => typeof item === "string"),
    );
    return Object.fromEntries(entries);
  } catch {
    // Server render and private mode both land here; progress just starts empty.
    return {};
  }
}

function persist(progress: ProgressMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable; progress lives in memory for this visit.
  }
}

interface ProgressState {
  progress: ProgressMap;
  /** Reads saved progress after hydration, so SSR and client agree on first paint. */
  sync: () => void;
  toggleLesson: (courseId: string, slug: string) => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  progress: {},
  sync: () => set({ progress: readStorage() }),
  toggleLesson: (courseId, slug) => {
    set((state) => {
      const done = state.progress[courseId] ?? [];
      const next = done.includes(slug) ? done.filter((item) => item !== slug) : [...done, slug];
      const progress = { ...state.progress, [courseId]: next };
      persist(progress);
      return { progress };
    });
  },
}));

/** Selectors reading the map directly keep components reactive to updates. */
export const isLessonDone = (state: ProgressState, courseId: string, slug: string): boolean =>
  (state.progress[courseId] ?? []).includes(slug);

export const doneLessons = (state: ProgressState, courseId: string): string[] =>
  state.progress[courseId] ?? [];
