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

function xpFor(task: PracticeTask, score: number, hintsUsed: number): number {
  if (score < 60) return 0;
  const base = task.xp;
  const bonus = score >= 90 ? Math.round(base * 0.5) : 0;
  const penalty = hintsUsed * Math.round(base * 0.1);
  return Math.max(1, base + bonus - penalty);
}

export const useSolutionsStore = create<SolutionsState>((set, get) => ({
  best: {},

  submit: async (task, code, hintsUsed) => {
    const result = runTests(task, code);
    const score = scoreSolution(result, code, task.reference, hintsUsed);
    const record: SolutionRecord = { code, result, score, hintsUsed };

    const userId = useAuthStore.getState().userId;
    if (result.passed && userId) {
      const xp = xpFor(task, score.total, hintsUsed);
      await supabase.from("solutions").insert({
        task_id: task.id,
        language: task.language,
        code,
        score: score.total,
        passed: result.passed,
        hints_used: hintsUsed,
        execution_ms: result.executionMs,
      });
      await supabase.rpc("add_xp", { amount: xp });
      await supabase.rpc("add_activity", { p_xp: xp });
      await useAuthStore.getState().refreshProfile();
    }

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
