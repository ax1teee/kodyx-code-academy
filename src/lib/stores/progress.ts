import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/lib/stores/auth";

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

/** Pushes every locally-completed lesson to the database once. */
async function migrateToCloud(progress: ProgressMap): Promise<void> {
  const rows = Object.entries(progress).flatMap(([courseId, slugs]) =>
    slugs.map((lessonSlug) => ({ course_id: courseId, lesson_slug: lessonSlug })),
  );
  if (rows.length === 0) return;
  await supabase
    .from("user_lessons")
    .upsert(rows, { onConflict: "user_id,lesson_slug", ignoreDuplicates: true });
}

interface ProgressState {
  progress: ProgressMap;
  /** Hydrates from localStorage, then merges cloud rows when signed in. */
  sync: () => void;
  toggleLesson: (courseId: string, slug: string) => void;
  /** Called right after sign-up: uploads guest progress. */
  migrateGuestProgress: () => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  progress: {},

  sync: () => {
    set({ progress: readStorage() });
    const userId = useAuthStore.getState().userId;
    if (!userId) return;
    (async () => {
      const { data } = await supabase.from("user_lessons").select("course_id, lesson_slug");
      if (!data || data.length === 0) return;
      const cloud: ProgressMap = {};
      for (const row of data) {
        (cloud[row.course_id] ??= []).push(row.lesson_slug);
      }
      set((state) => {
        const merged: ProgressMap = { ...state.progress };
        for (const [courseId, slugs] of Object.entries(cloud)) {
          merged[courseId] = [...new Set([...(merged[courseId] ?? []), ...slugs])];
        }
        persist(merged);
        return { progress: merged };
      });
    })();
  },

  toggleLesson: (courseId, slug) => {
    set((state) => {
      const done = state.progress[courseId] ?? [];
      const next = done.includes(slug) ? done.filter((item) => item !== slug) : [...done, slug];
      const progress = { ...state.progress, [courseId]: next };
      persist(progress);
      if (useAuthStore.getState().userId) {
        if (done.includes(slug)) {
          (async () => {
            await supabase
              .from("user_lessons")
              .delete()
              .eq("course_id", courseId)
              .eq("lesson_slug", slug);
          })();
        } else {
          (async () => {
            await supabase.from("user_lessons").insert({ course_id: courseId, lesson_slug: slug });
          })();
        }
      }
      return { progress };
    });
  },

  migrateGuestProgress: async () => {
    await migrateToCloud(get().progress);
  },
}));

/** Selectors reading the map directly keep components reactive to updates. */
export const isLessonDone = (state: ProgressState, courseId: string, slug: string): boolean =>
  (state.progress[courseId] ?? []).includes(slug);

export const doneLessons = (state: ProgressState, courseId: string): string[] =>
  state.progress[courseId] ?? [];
