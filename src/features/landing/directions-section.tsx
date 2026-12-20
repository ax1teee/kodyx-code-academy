import {
  BrainCircuit,
  Check,
  Gamepad2,
  Globe,
  Server,
  Smartphone,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { SectionHeading } from "@/components/section-heading";
import { directions, type DirectionId } from "@/content/directions";
import { languageById } from "@/content/languages";
import { useT } from "@/lib/i18n";
import { useSelectionStore } from "@/lib/stores/selection";

const icons: Record<DirectionId, LucideIcon> = {
  web: Globe,
  mobile: Smartphone,
  data: BrainCircuit,
  games: Gamepad2,
  backend: Server,
  devops: Workflow,
};

export function DirectionsSection() {
  const t = useT();
  const selected = useSelectionStore((state) => state.directionId);
  const toggle = useSelectionStore((state) => state.toggleDirection);

  return (
    <section id="directions" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading
        eyebrow={t.directions.eyebrow}
        title={t.directions.title}
        subtitle={t.directions.subtitle}
      />
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {directions.map((direction, index) => {
          const Icon = icons[direction.id];
          const copy = t.directions.items[direction.id];
          const active = selected === direction.id;
          return (
            <Reveal key={direction.id} delay={(index % 3) * 0.07}>
              <GlowCard tilt glow={direction.glow} active={active} className="h-full">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(direction.id)}
                  className="group relative flex h-full w-full flex-col items-start rounded-[inherit] p-6 text-left"
                >
                  <span
                    className="grid size-12 place-items-center rounded-xl border transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                    style={{
                      color: direction.glow,
                      backgroundColor: `color-mix(in oklab, ${direction.glow} 12%, transparent)`,
                      boxShadow: `0 8px 30px -8px color-mix(in oklab, ${direction.glow} 70%, transparent)`,
                    }}
                  >
                    <Icon className="size-6" strokeWidth={1.75} />
                  </span>
                  <span className="mt-5 text-xl font-semibold tracking-tight">{copy.title}</span>
                  <span className="mt-2 text-sm text-pretty text-muted-foreground">
                    {copy.description}
                  </span>
                  <span className="mt-6 flex flex-wrap gap-2">
                    {direction.languages.map((id) => (
                      <span
                        key={id}
                        className="rounded-full border px-2.5 py-1 font-mono text-xs text-muted-foreground"
                      >
                        {languageById(id)?.name ?? id}
                      </span>
                    ))}
                  </span>
                  {active && (
                    <span
                      className="absolute top-5 right-5 grid size-6 place-items-center rounded-full text-background"
                      style={{ backgroundColor: direction.glow }}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                      <span className="sr-only">{t.directions.selected}</span>
                    </span>
                  )}
                </button>
              </GlowCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
