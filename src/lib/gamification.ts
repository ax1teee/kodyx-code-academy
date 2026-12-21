/** XP thresholds: level N starts at N*N*100 XP (level 1 = 0 XP, 2 = 400, 3 = 900…). */
export function levelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
}

/** Progress 0..1 towards the next level. */
export function levelProgress(xp: number): number {
  const level = levelFromXp(xp);
  const currentFloor = (level - 1) * (level - 1) * 100;
  const nextFloor = level * level * 100;
  return Math.min(1, Math.max(0, (xp - currentFloor) / (nextFloor - currentFloor)));
}

export function xpForNextLevel(xp: number): number {
  const level = levelFromXp(xp);
  return level * level * 100;
}

/** Consecutive active days ending today (or yesterday, if today not yet active). */
export function streakFromActivity(days: Set<string>): number {
  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const shift = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

  let start = today;
  if (!days.has(iso(today))) {
    const yesterday = shift(today, -1);
    if (!days.has(iso(yesterday))) return 0;
    start = yesterday;
  }
  let streak = 0;
  const cursor = new Date(start);
  while (days.has(iso(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const achievements: AchievementDef[] = [
  { id: "first-task", title: "Первая задача", description: "Решена первая задача", icon: "🌱" },
  { id: "streak-7", title: "Неделя огня", description: "7 дней подряд", icon: "🔥" },
  { id: "tasks-100", title: "Сотня", description: "100 решённых задач", icon: "💯" },
  { id: "elegant-10", title: "Гений кода", description: "10 элегантных решений", icon: "✨" },
  { id: "course-done", title: "Финиш курса", description: "Курс завершён полностью", icon: "🎓" },
];

export function earnedAchievements(input: {
  solvedCount: number;
  streak: number;
  elegantCount: number;
  completedCourses: number;
}): Set<string> {
  const set = new Set<string>();
  if (input.solvedCount >= 1) set.add("first-task");
  if (input.streak >= 7) set.add("streak-7");
  if (input.solvedCount >= 100) set.add("tasks-100");
  if (input.elegantCount >= 10) set.add("elegant-10");
  if (input.completedCourses >= 1) set.add("course-done");
  return set;
}
