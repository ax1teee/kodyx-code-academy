import { create } from "zustand";

import type { CodeRunResult } from "@/lib/runner";
import { getCodeRunner } from "@/lib/runner";
import type { PracticeTask } from "@/content/practice-tasks";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/lib/stores/auth";

export interface ScoreBreakdown {
  total: number;
  correctness: number;
  speed: number;
  brevity: number;
  hintsPenalty: number;
}

export interface SolutionRecord {
  code: string;
  result: CodeRunResult;
  score: ScoreBreakdown;
  hintsUsed: number;
  xpAwarded: number;
}

interface SolutionsState {
  /** Best solution per task id, kept for the "best of" logic and re-takes. */
  best: Record<string, SolutionRecord>;
  submit: (task: PracticeTask, code: string, hintsUsed: number) => Promise<SolutionRecord>;
}

/** Local mirror of the server formula, used to show guests a score. */
export function scoreSolution(
  result: Pick<CodeRunResult, "passed" | "executionMs">,
  code: string,
  reference: string,
  hintsUsed: number,
): ScoreBreakdown {
  const correctness = result.passed ? 60 : 0;
  const speed = result.passed ? Math.max(0, 15 - Math.min(15, result.executionMs / 40)) : 0;
  const codeLines = code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length;
  const refLines = reference.split("\n").filter((l) => l.trim()).length || 3;
  const brevity = result.passed ? Math.max(0, 15 - Math.max(0, codeLines - refLines) * 2) : 0;
  const hintsPenalty = hintsUsed * 3;
  const total = Math.round(
    Math.max(0, Math.min(100, correctness + speed + brevity - hintsPenalty)),
  );
  return {
    total,
    correctness,
    speed: Math.round(speed),
    brevity: Math.round(brevity),
    hintsPenalty,
  };
}

export const useSolutionsStore = create<SolutionsState>((set) => ({
  best: {},

  submit: async (task, code, hintsUsed) => {
    const runner = getCodeRunner(task.language);
    const result = await runner.run({
      language: task.language,
      functionName: task.functionName,
      code,
      tests: task.tests,
    });
    const localScore = scoreSolution(result, code, task.reference, hintsUsed);
    const userId = useAuthStore.getState().userId;

    let score = localScore;
    let xpAwarded = 0;

    if (result.passed && userId) {
      // Server is the source of truth: computes the score, grants XP, logs activity.
      const { data, error } = await supabase.rpc("submit_solution", {
        p_task_id: task.id,
        p_code: code,
        p_passed: true,
        p_hints_used: hintsUsed,
        p_execution_ms: result.executionMs,
      });
      if (!error && data && typeof data === "object" && "score" in data) {
        const payload = data as {
          score: {
            total: number;
            correctness: number;
            speed: number;
            brevity: number;
            hintsPenalty: number;
          };
          xp_awarded: number;
        };
        score = payload.score;
        xpAwarded = payload.xp_awarded ?? 0;
        await useAuthStore.getState().refreshProfile();
      } else if (error) {
        console.error("submit_solution failed:", error.message);
      }
    }

    const record: SolutionRecord = { code, result, score, hintsUsed, xpAwarded };
    set((state) => {
      const current = state.best[task.id];
      return {
        best:
          !current || score.total > current.score.total
            ? { ...state.best, [task.id]: record }
            : state.best,
      };
    });
    return record;
  },
}));

export const bestSolution = (state: SolutionsState, taskId: string): SolutionRecord | undefined =>
  state.best[taskId];
