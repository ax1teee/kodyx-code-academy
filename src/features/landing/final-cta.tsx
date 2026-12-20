import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Magnetic } from "@/components/effects/magnetic";
import { Reveal } from "@/components/effects/reveal";
import { languageById } from "@/content/languages";
import { format, useT } from "@/lib/i18n";
import { useSelectionStore } from "@/lib/stores/selection";

export function FinalCta() {
  const t = useT();
  const languageId = useSelectionStore((state) => state.languageId);
  const directionId = useSelectionStore((state) => state.directionId);

  const language = languageId ? languageById(languageId) : undefined;
  const direction = directionId ? t.directions.items[directionId].title : undefined;
  const chosen = [language?.name, direction].filter((item): item is string => Boolean(item));

  return (
    <section className="mx-auto max-w-6xl px-5 pt-12 pb-28">
      <Reveal>
        <GlowCard className="overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-x-0 -top-40 mx-auto h-80 w-2/3 rounded-full opacity-30 blur-3xl"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          />
          <div className="relative px-6 py-16 text-center sm:py-24">
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
              {t.cta.title}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              {t.cta.subtitle}
            </p>
            {chosen.length > 0 && (
              <p className="mt-6 text-sm text-muted-foreground">
                {t.cta.chosen}:{" "}
                <span className="font-medium text-foreground">{chosen.join(" · ")}</span>
              </p>
            )}
            <div className="mt-10">
              <Magnetic>
                <Link to="/login" className="btn btn-primary">
                  {language ? format(t.cta.buttonWith, { language: language.name }) : t.cta.button}
                  <ArrowRight className="size-4" />
                </Link>
              </Magnetic>
            </div>
          </div>
        </GlowCard>
      </Reveal>
    </section>
  );
}
