import { Check } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { SectionHeading } from "@/components/section-heading";
import { languages } from "@/content/languages";
import { useT } from "@/lib/i18n";
import { useSelectionStore } from "@/lib/stores/selection";

export function LanguagesSection() {
  const t = useT();
  const selected = useSelectionStore((state) => state.languageId);
  const toggle = useSelectionStore((state) => state.toggleLanguage);

  return (
    <section id="languages" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading
        eyebrow={t.languages.eyebrow}
        title={t.languages.title}
        subtitle={t.languages.subtitle}
      />
      <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {languages.map((language, index) => {
          const active = selected === language.id;
          return (
            <Reveal key={language.id} delay={(index % 4) * 0.06}>
              <GlowCard tilt glow={language.glow} active={active} className="h-full">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(language.id)}
                  className="group relative flex h-full w-full flex-col items-start rounded-[inherit] p-5 text-left"
                >
                  <span
                    className="grid size-12 place-items-center rounded-xl border transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                    style={{
                      color: language.glow,
                      backgroundColor: `color-mix(in oklab, ${language.glow} 12%, transparent)`,
                      boxShadow: `0 8px 30px -8px color-mix(in oklab, ${language.glow} 70%, transparent)`,
                    }}
                  >
                    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden>
                      <path d={language.iconPath} />
                    </svg>
                  </span>
                  <span className="mt-5 text-lg font-semibold tracking-tight">{language.name}</span>
                  <span className="mt-1 text-sm text-muted-foreground">
                    {t.languages.taglines[language.id]}
                  </span>
                  {active && (
                    <span
                      className="absolute top-4 right-4 grid size-6 place-items-center rounded-full text-background"
                      style={{ backgroundColor: language.glow }}
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                      <span className="sr-only">{t.languages.selected}</span>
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
