import { useEffect, useRef, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/**
 * Something hanging from a point that swings when the pointer brushes past it (harder the faster
 * you move), then settles. On touch screens it gets a little nudge when it scrolls into view.
 */
export function Swing({ children, className = "", pivot = "50% 0%", delay = 0 }: { children: ReactNode; className?: string; pivot?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const push = useMotionValue(0);
  const rotate = useSpring(push, { stiffness: 70, damping: 4.5, mass: 1.2 });
  const release = useRef(0);
  const seen = useInView(ref, { once: true, amount: 0.6 });

  const nudge = (deg: number) => {
    if (reduced) return;
    push.set(Math.max(-26, Math.min(26, deg)));
    window.clearTimeout(release.current);
    release.current = window.setTimeout(() => push.set(0), 70);
  };

  useEffect(() => {
    if (!seen) return;
    const t = window.setTimeout(() => nudge(9), 300 + delay * 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  useEffect(() => () => window.clearTimeout(release.current), []);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotate, transformOrigin: pivot }}
      onPointerMove={(e) => Math.abs(e.movementX) > 1 && nudge(e.movementX * 0.9)}
    >
      {children}
    </motion.div>
  );
}
