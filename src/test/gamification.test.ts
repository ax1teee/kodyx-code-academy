import { describe, expect, it } from "vitest";

import {
  levelFromXp,
  levelProgress,
  streakFromActivity,
  earnedAchievements,
} from "@/lib/gamification";
import { scoreSolution } from "@/lib/stores/solutions";

describe("scoreSolution", () => {
  const reference = "def sum_list(numbers):\n    return sum(numbers)\n";

  it("gives a passing, hint-free solution a perfect correctness component", () => {
    const score = scoreSolution(
      { passed: true, executionMs: 0 },
      "def x():\n    pass\n",
      reference,
      0,
    );
    expect(score.correctness).toBe(60);
    expect(score.hintsPenalty).toBe(0);
  });

  it("gives zero for a failing solution regardless of other factors", () => {
    const score = scoreSolution(
      { passed: false, executionMs: 5 },
      "def x():\n    pass\n",
      reference,
      0,
    );
    expect(score.total).toBe(0);
    expect(score.correctness).toBe(0);
  });

  it("penalises each hint by 3 points", () => {
    const clean = scoreSolution(
      { passed: true, executionMs: 0 },
      "def x():\n    pass\n",
      reference,
      0,
    );
    const one = scoreSolution(
      { passed: true, executionMs: 0 },
      "def x():\n    pass\n",
      reference,
      1,
    );
    const three = scoreSolution(
      { passed: true, executionMs: 0 },
      "def x():\n    pass\n",
      reference,
      3,
    );
    expect(one.total).toBe(clean.total - 3);
    expect(three.hintsPenalty).toBe(9);
  });

  it("rewards brevity: longer code than the reference scores less", () => {
    const short = scoreSolution(
      { passed: true, executionMs: 0 },
      "def sum_list(numbers):\n    return sum(numbers)\n",
      reference,
      0,
    );
    const long = scoreSolution(
      { passed: true, executionMs: 0 },
      "def sum_list(numbers):\n    total = 0\n    for n in numbers:\n        total = total + n\n    return total\n",
      reference,
      0,
    );
    expect(long.brevity).toBeLessThan(short.brevity);
  });

  it("never returns below 0 or above 100", () => {
    const max = scoreSolution({ passed: true, executionMs: 0 }, "x\n", reference, 0);
    const min = scoreSolution({ passed: true, executionMs: 10_000 }, "x\n", reference, 10);
    expect(max.total).toBeLessThanOrEqual(100);
    expect(min.total).toBeGreaterThanOrEqual(0);
  });
});

describe("levelFromXp / levelProgress", () => {
  it("starts at level 1 with 0 XP", () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelProgress(0)).toBe(0);
  });

  it("level thresholds sit at N^2 * 100 XP", () => {
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(400)).toBe(3);
    expect(levelFromXp(900)).toBe(4);
  });

  it("progress spans the current level band", () => {
    // Level 2 band: 100..400, so 250 XP is halfway.
    expect(levelProgress(250)).toBeCloseTo(0.5, 5);
    expect(levelProgress(400)).toBe(0);
  });
});

describe("streakFromActivity", () => {
  const iso = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  };

  it("is 0 with no activity", () => {
    expect(streakFromActivity(new Set())).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    const days = new Set([iso(0), iso(-1), iso(-2)]);
    expect(streakFromActivity(days)).toBe(3);
  });

  it("still counts when the last active day was yesterday", () => {
    const days = new Set([iso(-1), iso(-2)]);
    expect(streakFromActivity(days)).toBe(2);
  });

  it("breaks on a gap", () => {
    const days = new Set([iso(0), iso(-2)]);
    expect(streakFromActivity(days)).toBe(1);
  });
});

describe("earnedAchievements", () => {
  it("reaches milestones at exact thresholds", () => {
    const set = earnedAchievements({
      solvedCount: 1,
      streak: 7,
      elegantCount: 10,
      completedCourses: 1,
    });
    expect(set.has("first-task")).toBe(true);
    expect(set.has("streak-7")).toBe(true);
    expect(set.has("elegant-10")).toBe(true);
    expect(set.has("course-done")).toBe(true);
    expect(set.has("tasks-100")).toBe(false);
  });

  it("stays empty for a fresh account", () => {
    expect(
      earnedAchievements({ solvedCount: 0, streak: 0, elegantCount: 0, completedCourses: 0 }).size,
    ).toBe(0);
  });
});
