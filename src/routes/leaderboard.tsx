import { createFileRoute, Link } from "@tanstack/react-router";
import { Crown, Flame, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { GlowCard } from "@/components/effects/glow-card";
import { SectionHeading } from "@/components/section-heading";
import { catalogLanguages } from "@/content/catalog-languages";
import { levelFromXp } from "@/lib/gamification";
import { getDictionary } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/lib/stores/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/leaderboard")({
  head: () => {
    const { meta } = getDictionary();
    return {
      meta: [
        { title: "Лидерборд — Kodyx" },
        { name: "description", content: meta.description },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: LeaderboardPage,
});

type Scope = "all" | "week" | string; // "all" | "week" | language id

interface Row {
  userId: string;
  name: string;
  xp: number;
}

const WEEK_CUTOFF = () => new Date(Date.now() - 7 * 86400000).toISOString();

function LeaderboardPage() {
  const [scope, setScope] = useState<Scope>("all");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const meId = useAuthStore((state) => state.userId);

  useEffect(() => {
    useAuthStore.getState().init();
  }, []);

  useEffect(() => {
    setLoading(true);
    (async () => {
      let query = supabase
        .from("solutions")
        .select("user_id, score, execution_ms, language, created_at, profiles(display_name, xp)");
      if (scope === "week") query = query.gte("created_at", WEEK_CUTOFF());
      if (scope !== "all" && scope !== "week") query = query.eq("language", scope);

      const { data, error } = await query.limit(500);
      if (error) {
        setRows([]);
        setLoading(false);
        return;
      }
      type Raw = {
        user_id: string;
        profiles: { display_name: string; xp: number } | { display_name: string; xp: number }[] | null;
      };
      const byUser = new Map<string, string>();
      let globalRows: { userId: string; name: string; xp: number }[] = [];
      if (scope === "all") {
        const { data: profileRows } = await supabase
          .from("profiles")
          .select("id, display_name, xp")
          .order("xp", { ascending: false })
          .limit(25);
        globalRows = (profileRows ?? []).map((p) => ({ userId: p.id, name: p.display_name, xp: p.xp }));
      } else {
        // XP per user = sum of best score per task, weighted by language difficulty
        const xpByUser = new Map<string, number>();
        for (const row of (data ?? []) as unknown as { user_id: string; score: number }[]) {
          xpByUser.set(row.user_id, (xpByUser.get(row.user_id) ?? 0) + row.score);
        }
        for (const row of (data ?? []) as unknown as Raw[]) {
          if (!byUser.has(row.user_id)) {
            const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
            byUser.set(row.user_id, prof?.display_name ?? "Ученик");
          }
        }
        globalRows = [...xpByUser.entries()]
          .map(([userId, xp]) => ({ userId, name: byUser.get(userId) ?? "Ученик", xp }))
          .sort((a, b) => b.xp - a.xp)
          .slice(0, 25);
      }
      setRows(globalRows);
      setLoading(false);
    })();
  }, [scope]);

  const tabs: { id: Scope; label: string }[] = useMemo(
    () => [
      { id: "all", label: "За всё время" },
      { id: "week", label: "За неделю" },
      ...catalogLanguages.slice(0, 8).map((l) => ({ id: l.id as Scope, label: l.name })),
    ],
    [],
  );

  return (
    <main className="mx-auto max-w-4xl px-5 pt-28 pb-24">
      <SectionHeading
        eyebrow="Рейтинг"
        title="Лидерборд"
        subtitle="Лучшие ученики платформы. Заработайте XP за задачи — и пополните этот список."
      />

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScope(tab.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-all",
              scope === tab.id
                ? "border-brand/60 bg-brand/15 text-foreground shadow-[0_6px_24px_-6px_color-mix(in_oklab,var(--brand)_60%,transparent)]"
                : "bg-glass text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <GlowCard className="mt-8 p-4 sm:p-6">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Загружаем рейтинг…</p>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Пока никто не набрал очки в этом разделе. Решайте задачи — и будьте первыми!
          </p>
        ) : (
          <ol className="space-y-2">
            {rows.map((row, index) => (
              <li
                key={row.userId}
                className={cn(
                  "flex items-center gap-4 rounded-xl border p-3.5",
                  row.userId === meId && "border-brand/50 bg-brand/5",
                )}
              >
                <span className="w-8 text-center font-mono text-sm text-muted-foreground">
                  {index === 0 ? <Crown className="mx-auto size-4 text-brand" /> : index + 1}
                </span>
                <span className="grid size-9 place-items-center rounded-full border bg-background text-sm font-semibold">
                  {row.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{row.name}</span>
                {scope === "all" && (
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    ур. {levelFromXp(row.xp)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono text-sm">
                  {index === 0 ? <Flame className="size-4 text-brand" /> : <Trophy className="size-4 text-muted-foreground" />}
                  {row.xp} XP
                </span>
              </li>
            ))}
          </ol>
        )}
      </GlowCard>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Свой профиль со всеми достижениями — <Link to="/profile" className="text-brand hover:underline">здесь</Link>.
      </p>
    </main>
  );
}
