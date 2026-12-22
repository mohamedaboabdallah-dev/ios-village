import { useEffect, useId, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

/**
 * The IOS evil eye, alive: the pupil follows the pointer (or wanders when nobody is pointing),
 * the eye blinks now and then, and when `photo` is set the iris shows that photo while the pupil
 * narrows, as if the eye were looking at it.
 */
export function LivingEye({ photo, className = "" }: { photo?: string | null; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = useReducedMotion();

  // where the pupil looks, in viewBox units from the centre
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 160, damping: 18, mass: 0.6 });
  const y = useSpring(ty, { stiffness: 160, damping: 18, mass: 0.6 });
  const irisX = useTransform(x, (v) => 50 + v);
  const irisY = useTransform(y, (v) => 50 + v);
  const pupilX = useTransform(x, (v) => 50 + v * 1.15);
  const pupilY = useTransform(y, (v) => 50 + v * 1.15);
  const glintX = useTransform(x, (v) => 56 + v * 1.15);
  const glintY = useTransform(y, (v) => 43 + v * 1.15);

  const lid = useMotionValue(1);
  const pupilR = useSpring(12, { stiffness: 220, damping: 20 });

  useEffect(() => {
    pupilR.set(photo ? 7 : 12);
  }, [photo, pupilR]);

  // look at the pointer; wander on its own after a few still seconds (and on touch screens)
  useEffect(() => {
    if (reduced) return;
    let last = 0;
    const look = (cx: number, cy: number) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(d / (r.width * 2.2), 1) * 9;
      tx.set((dx / d) * reach);
      ty.set((dy / d) * reach);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      last = performance.now();
      look(e.clientX, e.clientY);
    };
    const wander = window.setInterval(() => {
      if (performance.now() - last < 2600) return;
      const a = Math.random() * Math.PI * 2;
      const reach = Math.random() < 0.3 ? 0 : 4 + Math.random() * 5;
      tx.set(Math.cos(a) * reach);
      ty.set(Math.sin(a) * reach * 0.8);
    }, 1700);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.clearInterval(wander);
    };
  }, [reduced, tx, ty]);

  // a blink every few seconds, sometimes a double one
  useEffect(() => {
    if (reduced) return;
    let t = 0;
    const blink = () => {
      const twice = Math.random() < 0.25;
      animate(lid, twice ? [1, 0.06, 1, 0.06, 1] : [1, 0.06, 1], { duration: twice ? 0.5 : 0.24, ease: "easeInOut" });
      t = window.setTimeout(blink, 2800 + Math.random() * 3200);
    };
    t = window.setTimeout(blink, 1600);
    return () => window.clearTimeout(t);
  }, [reduced, lid]);

  return (
    <svg ref={ref} viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <clipPath id={`iris-${uid}`}>
          <motion.circle cx={irisX} cy={irisY} r="27" />
        </clipPath>
        <radialGradient id={`shade-${uid}`} cx="50%" cy="40%" r="60%">
          <stop offset="70%" stopColor="#101645" stopOpacity="0" />
          <stop offset="100%" stopColor="#101645" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="#1e2a78" />
      <motion.g style={{ scaleY: lid, transformOrigin: "50px 50px" }}>
        <circle cx="50" cy="50" r="38" fill="#fff" />
        <motion.circle cx={irisX} cy={irisY} r="27" fill="#27a9e1" />
        {photo && (
          <motion.image
            key={photo}
            href={photo}
            x="18"
            y="18"
            width="64"
            height="64"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#iris-${uid})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.35 }}
          />
        )}
        <motion.circle cx={irisX} cy={irisY} r="27" fill="none" stroke="#1e2a78" strokeOpacity="0.35" strokeWidth="1.2" />
        <motion.circle cx={pupilX} cy={pupilY} r={pupilR} fill="#101645" />
        <motion.circle cx={glintX} cy={glintY} r="3.2" fill="#fff" fillOpacity="0.9" />
        <circle cx="50" cy="50" r="38" fill={`url(#shade-${uid})`} />
      </motion.g>
    </svg>
  );
}
