import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, Sparkles, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { GlowCard } from "@/components/effects/glow-card";
import { getDictionary } from "@/lib/i18n";
import {
  achievements,
  earnedAchievements,
  levelFromXp,
  levelProgress,
  streakFromActivity,
  xpForNextLevel,
} from "@/lib/gamification";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/lib/stores/auth";
import { catalogLanguageById } from "@/content/catalog-languages";

export const Route = createFileRoute("/profile")({
  head: () => {
    const { meta } = getDictionary();
    return {
      meta: [
        { title: "Профиль — Kodyx" },
        { name: "description", content: meta.description },
        { property: "og:type", content: "website" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ProfilePage,
});

interface ActivityRow {
  day: string;
  xp: number;
}

interface SkillSlice {
  language: string;
  count: number;
}

function ActivityCalendar({ days }: { days: Map<string, number> }) {
  const cells: { date: string; xp: number }[] = [];
  const today = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    cells.push({ date: iso, xp: days.get(iso) ?? 0 });
  }
  return (
    <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
      {cells.map((cell) => {
        const intensity = cell.xp === 0 ? 0 : cell.xp < 30 ? 1 : cell.xp < 100 ? 2 : 3;
        return (
          <span
            key={cell.date}
            title={`${cell.date}: ${cell.xp} XP`}
            className="size-[11px] rounded-[3px] border"
            style={{
              backgroundColor:
                intensity === 0
                  ? "color-mix(in oklab, var(--foreground) 6%, transparent)"
                  : `color-mix(in oklab, var(--brand) ${intensity * 25 + 15}%, transparent)`,
              boxShadow:
                intensity >= 2
                  ? "0 0 8px color-mix(in oklab, var(--brand) 50%, transparent)"
                  : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

function SkillRadar({ skills }: { skills: SkillSlice[] }) {
  const max = Math.max(1, ...skills.map((s) => s.count));
  const angle = (i: number, n: number) => (i / n) * Math.PI * 2 - Math.PI / 2;
  const radius = 80;
  const points = skills.map((skill, i) => {
    const r = (skill.count / max) * radius;
    return {
      x: 100 + Math.cos(angle(i, skills.length)) * r,
      y: 100 + Math.sin(angle(i, skills.length)) * r,
    };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox="0 0 200 200" className="mx-auto size-52">
      {[0.33, 0.66, 1].map((ring) => (
        <circle
          key={ring}
          cx="100"
          cy="100"
          r={radius * ring}
          fill="none"
          stroke="var(--border)"
          strokeDasharray="2 3"
        />
      ))}
      {skills.map((skill, i) => {
        const end = angle(i, skills.length);
        return (
          <text
            key={skill.language}
            x={100 + Math.cos(end) * (radius + 14)}
            y={100 + Math.sin(end) * (radius + 14)}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground text-[8px]"
          >
            {catalogLanguageById(skill.language)?.short ?? skill.language}
          </text>
        );
      })}
      {points.length >= 3 && (
        <motion.polygon
          points={polygon}
          fill="color-mix(in oklab, var(--brand) 25%, transparent)"
          stroke="var(--brand)"
          strokeWidth="1.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ transformOrigin: "100px 100px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </svg>
  );
}

function ProfilePage() {
  const userId = useAuthStore((state) => state.userId);
  const profile = useAuthStore((state) => state.profile);

  const [activity, setActivity] = useState<Map<string, number>>(new Map());
  const [skills, setSkills] = useState<SkillSlice[]>([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [elegantCount, setElegantCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    useAuthStore.getState().init();
  }, []);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    (async () => {
      const [activityRes, skillsRes, solvedRes, elegantRes] = await Promise.all([
        supabase.from("activity_days").select("day, xp").eq("user_id", userId),
        supabase
          .from("solutions")
          .select("language, task_id")
          .eq("user_id", userId)
          .eq("passed", true),
        supabase.from("solutions").select("task_id").eq("user_id", userId).eq("passed", true),
        supabase
          .from("solutions")
          .select("task_id")
          .eq("user_id", userId)
          .eq("passed", true)
          .gte("score", 90),
      ]);
      const map = new Map<string, number>();
      for (const row of (activityRes.data ?? []) as ActivityRow[]) map.set(row.day, row.xp);
      setActivity(map);

      const perLang = new Map<string, Set<string>>();
      for (const row of (skillsRes.data ?? []) as { language: string; task_id: string }[]) {
        (perLang.get(row.language) ?? perLang.set(row.language, new Set()).get(row.language)!).add(
          row.task_id,
        );
      }
      setSkills(
        [...perLang.entries()].map(([language, tasks]) => ({ language, count: tasks.size })),
      );
      const uniqueTasks = (rows: { task_id: string }[] | null) =>
        new Set((rows ?? []).map((r) => r.task_id)).size;
      setSolvedCount(uniqueTasks(solvedRes.data));
      setElegantCount(uniqueTasks(elegantRes.data));
      setLoading(false);
    })();
  }, [userId]);

  const streak = useMemo(() => streakFromActivity(new Set(activity.keys())), [activity]);
  const level = levelFromXp(profile?.xp ?? 0);
  const progress = levelProgress(profile?.xp ?? 0);
  const completedCourses = 0; // wired when course completion lands server-side
  const earned = earnedAchievements({ solvedCount, streak, elegantCount, completedCourses });

  if (!userId) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-32">
        <GlowCard className="w-full p-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Профиль</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Войдите, чтобы видеть XP, серию дней, достижения и радар навыков. Гостевой прогресс
            перенесётся автоматически.
          </p>
          <Link to="/login" className="btn btn-primary mt-8">
            Войти
          </Link>
        </GlowCard>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-5 pt-28 pb-24">
      <GlowCard className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span
            className="grid size-16 place-items-center rounded-2xl border bg-glass text-2xl font-semibold"
            style={{ boxShadow: "var(--shadow-glow)" }}
          >
            {(profile?.display_name ?? "У").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {profile?.display_name ?? "Ученик"}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="size-4 text-brand" /> Уровень {level}
              </span>
              <span>{profile?.xp ?? 0} XP</span>
              <span className="inline-flex items-center gap-1.5">
                <Flame className="size-4 text-brand" /> {streak} дн. подряд
              </span>
            </p>
          </div>
        </div>

        {/* Level bar */}
        <div className="mt-6">
          <div className="h-3 overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, var(--brand), var(--brand-2))",
                boxShadow: "0 0 18px color-mix(in oklab, var(--brand) 60%, transparent)",
              }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.round(progress * 100)}%` }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            До уровня {level + 1}: {profile?.xp ?? 0} / {xpForNextLevel(profile?.xp ?? 0)} XP
          </p>
        </div>
      </GlowCard>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border bg-glass p-6">
          <h2 className="text-lg font-semibold tracking-tight">Навыки</h2>
          {skills.length >= 3 ? (
            <SkillRadar skills={skills} />
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Решите задачи минимум на трёх языках — здесь появится радар навыков.
            </p>
          )}
        </section>

        <section className="rounded-2xl border bg-glass p-6">
          <h2 className="text-lg font-semibold tracking-tight">Активность за год</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Серия: <span className="font-semibold text-brand">{streak}</span> дней подряд
          </p>
          <div className="mt-4 overflow-x-auto pb-2">
            <ActivityCalendar days={activity} />
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border bg-glass p-6">
        <h2 className="text-lg font-semibold tracking-tight">Достижения</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {achievements.map((achievement) => {
            const has = earned.has(achievement.id);
            return (
              <div
                key={achievement.id}
                className="rounded-xl border p-3 text-center transition-all"
                style={{
                  opacity: has ? 1 : 0.35,
                  boxShadow: has ? "var(--shadow-glow)" : undefined,
                  borderColor: has
                    ? "color-mix(in oklab, var(--brand) 50%, transparent)"
                    : undefined,
                }}
              >
                <span className="text-2xl">{achievement.icon}</span>
                <p className="mt-1.5 text-xs font-semibold">{achievement.title}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {achievement.description}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 text-brand" />
          Элегантных решений: {elegantCount} · Решённых задач: {solvedCount}
        </p>
      </section>
    </main>
  );
}
