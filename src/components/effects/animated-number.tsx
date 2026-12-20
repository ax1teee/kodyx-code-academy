import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

import { formatNumber } from "@/lib/i18n";

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
}

/** Counts up from zero the first time it scrolls into view. */
export function AnimatedNumber({ value, suffix = "" }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = `${formatNumber(latest)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      {`${formatNumber(value)}${suffix}`}
    </span>
  );
}
