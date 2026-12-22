import { Reveal } from "@/components/effects/reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export function SectionHeading({ eyebrow, title, subtitle }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-xs tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">{subtitle}</p>
    </Reveal>
  );
}
