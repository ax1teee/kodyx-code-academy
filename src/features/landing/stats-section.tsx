import { AnimatedNumber } from "@/components/effects/animated-number";
import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { stats } from "@/content/stats";
import { useT } from "@/lib/i18n";

export function StatsSection() {
  const t = useT();

  return (
    <section aria-labelledby="stats-title" className="mx-auto max-w-6xl px-5 py-16">
      <h2 id="stats-title" className="sr-only">
        {t.stats.title}
      </h2>
      <Reveal>
        <GlowCard>
          <dl className="grid grid-cols-2 gap-y-10 px-6 py-10 lg:grid-cols-4 lg:py-14">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="flex flex-col-reverse items-center gap-2 px-2 text-center"
              >
                <dt className="text-sm text-muted-foreground">{t.stats.items[stat.id]}</dt>
                <dd className="text-gradient text-4xl font-semibold tracking-tight sm:text-5xl">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </GlowCard>
      </Reveal>
    </section>
  );
}
