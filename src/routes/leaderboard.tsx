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

type Scope = "all" | "week" | string;

interface Row {
  userId: string;
  name: string;
  xp: number;
}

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
      const { data, error } = await supabase.rpc("leaderboard", { p_scope: scope, p_limit: 25 });
      if (error) {
        setRows([]);
        setLoading(false);
        return;
      }
      type RpcRow = { user_id: string; display_name: string; xp: number };
      setRows(
        ((data ?? []) as unknown as RpcRow[]).map((row) => ({
          userId: row.user_id,
          name: row.display_name,
          xp: Number(row.xp),
        })),
      );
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
                  {index === 0 ? (
                    <Flame className="size-4 text-brand" />
                  ) : (
                    <Trophy className="size-4 text-muted-foreground" />
                  )}
                  {row.xp} XP
                </span>
              </li>
            ))}
          </ol>
        )}
      </GlowCard>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Свой профиль со всеми достижениями —{" "}
        <Link to="/profile" className="text-brand hover:underline">
          здесь
        </Link>
        .
      </p>
    </main>
  );
}
