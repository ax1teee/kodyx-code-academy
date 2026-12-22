import { Quote } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Reveal } from "@/components/effects/reveal";
import { SectionHeading } from "@/components/section-heading";
import { useT } from "@/lib/i18n";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.slice(0, 1))
    .join("")
    .slice(0, 2);

export function Testimonials() {
  const t = useT();

  return (
    <section id="reviews" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading
        eyebrow={t.reviews.eyebrow}
        title={t.reviews.title}
        subtitle={t.reviews.subtitle}
      />
      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {t.reviews.items.map((review, index) => (
          <Reveal key={review.name} delay={(index % 3) * 0.07} className="h-full">
            <GlowCard className="h-full">
              <figure className="flex h-full flex-col p-6">
                <Quote className="size-5 text-brand" aria-hidden />
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-pretty text-foreground/90">
                  {review.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-background"
                    style={{ backgroundImage: "var(--gradient-brand)" }}
                  >
                    {initials(review.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{review.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {review.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </GlowCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
