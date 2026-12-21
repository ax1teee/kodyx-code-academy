import { create } from "zustand";

import { runTests, type RunResult } from "@/lib/practice-runner";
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
  result: RunResult;
  score: ScoreBreakdown;
  hintsUsed: number;
  /** XP credited by the server for this submission (0 for guests and repeat attempts). */
  xpAwarded: number;
}

interface SolutionsState {
  /** Best solution per task id, kept for the "best of" logic and re-takes. */
  best: Record<string, SolutionRecord>;
  submit: (task: PracticeTask, code: string, hintsUsed: number) => Promise<SolutionRecord>;
}

const REFERENCE_LINES = 3; // rough baseline of the reference solution length

export function scoreSolution(
  result: RunResult,
  code: string,
  reference: string,
  hintsUsed: number,
): ScoreBreakdown {
  const correctness = result.passed ? 60 : 0;
  const speed = result.passed ? Math.max(0, 15 - Math.min(15, result.executionMs / 40)) : 0;
  const codeLines = code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length;
  const refLines = reference.split("\n").filter((l) => l.trim()).length || REFERENCE_LINES;
  const brevity = result.passed ? Math.max(0, 15 - Math.max(0, codeLines - refLines) * 2) : 0;
  const hintsPenalty = hintsUsed * 3;
  const total = Math.round(Math.max(0, Math.min(100, correctness + speed + brevity - hintsPenalty)));
  return { total, correctness, speed: Math.round(speed), brevity: Math.round(brevity), hintsPenalty };
}

interface SubmitResponse {
  solution_id: string;
  score: ScoreBreakdown;
  xp_awarded: number;
  best_score: number;
  first_pass: boolean;
}

export const useSolutionsStore = create<SolutionsState>((set) => ({
  best: {},

  submit: async (task, code, hintsUsed) => {
    const result = runTests(task, code);
    let score = scoreSolution(result, code, task.reference, hintsUsed);
    let xpAwarded = 0;

    const userId = useAuthStore.getState().userId;
    if (result.passed && userId) {
      // Score and XP are computed and credited by the database; the local score is only a guest preview.
      const { data, error } = await supabase.rpc("submit_solution", {
        p_task_id: task.id,
        p_code: code,
        p_passed: true,
        p_hints_used: hintsUsed,
        p_execution_ms: Math.round(result.executionMs),
      });
      if (error) throw new Error(error.message === "rate_limited" ? "Слишком много отправок, подождите минуту." : "Не удалось сохранить решение.");
      const response = data as SubmitResponse;
      score = response.score;
      xpAwarded = response.xp_awarded;
      await useAuthStore.getState().refreshProfile();
    }

    const record: SolutionRecord = { code, result, score, hintsUsed, xpAwarded };

    set((state) => {
      const current = state.best[task.id];
      return {
        best: !current || score.total > current.score.total ? { ...state.best, [task.id]: record } : state.best,
      };
    });
    return record;
  },
}));

export const bestSolution = (state: SolutionsState, taskId: string): SolutionRecord | undefined =>
  state.best[taskId];
