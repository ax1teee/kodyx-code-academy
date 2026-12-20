import { BookOpen, Code2, Compass, Rocket, type LucideIcon } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { SectionHeading } from "@/components/section-heading";
import { useT } from "@/lib/i18n";

const icons: LucideIcon[] = [Compass, BookOpen, Code2, Rocket];

export function HowItWorks() {
  const t = useT();

  return (
    <section id="how" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} subtitle={t.how.subtitle} />
      <ol className="relative mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          aria-hidden
          className="absolute inset-x-12 top-12 hidden h-px opacity-50 lg:block"
          style={{ backgroundImage: "var(--gradient-brand)" }}
        />
        {t.how.steps.map((step, index) => {
          const Icon = icons[index] ?? Compass;
          return (
            <li key={step.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <GlowCard className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-xl border bg-background text-brand">
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-sm text-muted-foreground/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm text-pretty text-muted-foreground">{step.text}</p>
                </GlowCard>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
