import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { GlowCard } from "@/components/effects/glow-card";
import { Magnetic } from "@/components/effects/magnetic";
import { useT } from "@/lib/i18n";

import { CodeDemo } from "./code-demo";

const ease = [0.16, 1, 0.3, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
});

export function Hero() {
  const t = useT();

  return (
    <section className="mx-auto max-w-6xl px-5 pt-36 pb-20 text-center sm:pt-44">
      <motion.div {...rise(0)}>
        <span className="inline-flex items-center gap-2 rounded-full border bg-glass px-4 py-1.5 text-xs text-muted-foreground backdrop-blur-md sm:text-sm">
          <Sparkles className="size-3.5 text-brand" />
          {t.hero.badge}
        </span>
      </motion.div>

      <motion.h1
        {...rise(0.08)}
        className="mx-auto mt-8 max-w-4xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl"
      >
        {t.hero.titleStart} <span className="text-gradient">{t.hero.titleAccent}</span>
      </motion.h1>

      <motion.p
        {...rise(0.16)}
        className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-xl"
      >
        {t.hero.subtitle}
      </motion.p>

      <motion.div
        {...rise(0.24)}
        className="mt-10 flex flex-wrap items-center justify-center gap-3"
      >
        <Magnetic>
          <Link to="/" hash="languages" className="btn btn-primary">
            {t.hero.primaryCta}
            <ArrowRight className="size-4" />
          </Link>
        </Magnetic>
        <Magnetic strength={0.2}>
          <Link to="/" hash="how" className="btn btn-ghost">
            {t.hero.secondaryCta}
          </Link>
        </Magnetic>
      </motion.div>

      <motion.p {...rise(0.3)} className="mt-5 text-sm text-muted-foreground">
        {t.hero.note}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.35, ease }}
        className="relative mx-auto mt-16 max-w-3xl"
      >
        <div
          aria-hidden
          className="absolute inset-x-10 -inset-y-6 -z-10 rounded-full opacity-30 blur-3xl"
          style={{ backgroundImage: "var(--gradient-brand)" }}
        />
        {/* Levitation: a slow float; MotionConfig drops it for reduced motion. */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <GlowCard tilt className="glass">
            <CodeDemo />
          </GlowCard>
        </motion.div>
      </motion.div>
    </section>
  );
}
