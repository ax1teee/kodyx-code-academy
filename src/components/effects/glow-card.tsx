import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionStyle,
} from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  /** 3D tilt that follows the cursor (mouse only, off for reduced motion). */
  tilt?: boolean;
  /** Any CSS colour; defaults to the brand colour. */
  glow?: string;
  active?: boolean;
}

const MAX_TILT = 7;
const spring = { stiffness: 170, damping: 16, mass: 0.6 };

/** Glass card with a gradient border and a spotlight that follows the cursor. */
export function GlowCard({
  children,
  className,
  tilt = false,
  glow,
  active = false,
}: GlowCardProps) {
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    element.style.setProperty("--mx", `${px * 100}%`);
    element.style.setProperty("--my", `${py * 100}%`);
    if (tilt && !reduceMotion && event.pointerType === "mouse") {
      rotateY.set((px - 0.5) * MAX_TILT * 2);
      rotateX.set((0.5 - py) * MAX_TILT * 2);
    }
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  const style = {
    rotateX,
    rotateY,
    transformPerspective: 1000,
    ...(glow ? { "--glow": glow } : {}),
  } as MotionStyle;

  return (
    <motion.div
      className={cn("glow-card", className)}
      data-active={active}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}
