import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/lib/stores/auth";
import { taskById } from "@/content/practice-tasks";

export interface FeedSolution {
  id: string;
  user_id: string;
  task_id: string;
  language: string;
  code: string;
  score: number;
  execution_ms: number;
  created_at: string;
  author_name: string;
  like_count: number;
  liked_by_me: boolean;
}

/** Public feed of passed solutions for a task, sorted by likes then score. */
export function useSolutionsFeed(taskId: string): {
  solutions: FeedSolution[];
  loading: boolean;
  error: string | null;
  reload: () => void;
} {
  const [solutions, setSolutions] = useState<FeedSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const userId = useAuthStore((state) => state.userId);

  useEffect(() => {
    setLoading(true);
    setError(null);
    (async () => {
      const { data, error: err } = await supabase
        .from("solutions")
        .select(
          `id, user_id, task_id, language, code, score, execution_ms, created_at,
           profiles(display_name),
           solution_likes(count),
           my_like:solution_likes(user_id)`,
        )
        .eq("task_id", taskId)
        .eq("passed", true)
        .order("score", { ascending: false })
        .limit(20);
      if (err) {
        setError("Не удалось загрузить ленту решений");
        setLoading(false);
        return;
      }
      type Raw = {
        id: string;
        user_id: string;
        task_id: string;
        language: string;
        code: string;
        score: number;
        execution_ms: number;
        created_at: string;
        profiles: { display_name: string } | { display_name: string }[] | null;
        solution_likes: { count: number }[] | null;
        my_like: { user_id: string }[] | null;
      };
      const mapped: FeedSolution[] = ((data ?? []) as unknown as Raw[]).map((row) => ({
        id: row.id,
        user_id: row.user_id,
        task_id: row.task_id,
        language: row.language,
        code: row.code,
        score: row.score,
        execution_ms: row.execution_ms,
        created_at: row.created_at,
        author_name: Array.isArray(row.profiles)
          ? (row.profiles[0]?.display_name ?? "Ученик")
          : (row.profiles?.display_name ?? "Ученик"),
        like_count: row.solution_likes?.[0]?.count ?? 0,
        liked_by_me: Boolean(row.my_like && row.my_like.length > 0),
      }));
      setSolutions(mapped);
      setLoading(false);
    })();
  }, [taskId, userId, tick]);

  return { solutions, loading, error, reload: () => setTick((n) => n + 1) };
}

/** Toggles a like; silently no-ops for guests. */
export async function toggleLike(solutionId: string, liked: boolean): Promise<void> {
  const userId = useAuthStore.getState().userId;
  if (!userId) return;
  if (liked) {
    await supabase
      .from("solution_likes")
      .delete()
      .eq("solution_id", solutionId)
      .eq("user_id", userId);
  } else {
    await supabase.from("solution_likes").insert({ solution_id: solutionId });
  }
}

export const feedTask = taskById;
