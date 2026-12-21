import { ThumbsUp } from "lucide-react";
import { useState } from "react";

import { toggleLike, useSolutionsFeed, type FeedSolution } from "@/lib/solutions-feed";
import { useAuthStore } from "@/lib/stores/auth";
import { useSolutionsStore } from "@/lib/stores/solutions";
import { taskById } from "@/content/practice-tasks";
import { cn } from "@/lib/utils";

interface Props {
  taskId: string;
  /** Set when the current viewer has solved this task themselves. */
  viewerSolved: boolean;
}

export function SolutionsFeed({ taskId, viewerSolved }: Props) {
  const { solutions, loading, error } = useSolutionsFeed(taskId);
  const userId = useAuthStore((state) => state.userId);
  const [, force] = useState(0);

  if (loading) return <p className="text-sm text-muted-foreground">Загружаем ленту…</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;

  return (
    <div className="space-y-3">
      {solutions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Пока никто не поделился решением. Станьте первым!
        </p>
      )}
      {solutions.map((solution) => (
        <article key={solution.id} className="rounded-2xl border bg-glass p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full border bg-background text-xs font-semibold">
                {solution.author_name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-sm font-medium">{solution.author_name}</span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">оценка {solution.score}</span>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl border bg-[oklch(0.2_0.02_285)] p-3.5 font-mono text-[12px] leading-relaxed">
            {solution.code}
          </pre>
          <button
            type="button"
            disabled={!viewerSolved || !userId || solution.user_id === userId}
            onClick={async () => {
              await toggleLike(solution.id, solution.liked_by_me);
              force((n) => n + 1);
            }}
            title={
              !viewerSolved
                ? "Лайкать можно после того, как вы сами решили задачу"
                : undefined
            }
            className={cn(
              "mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors",
              solution.liked_by_me ? "border-brand/60 text-brand" : "text-muted-foreground",
              (!viewerSolved || solution.user_id === userId) && "cursor-not-allowed opacity-50",
            )}
          >
            <ThumbsUp className="size-3.5" />
            {solution.like_count}
          </button>
        </article>
      ))}
    </div>
  );
}

export const solvedTasksCount = (taskIds: string[]): number =>
  taskIds.filter((id) => taskById(id) !== undefined).length;

export const useSolvedCheck = (taskId: string): boolean =>
  useSolutionsStore((state) => state.best[taskId] !== undefined);
