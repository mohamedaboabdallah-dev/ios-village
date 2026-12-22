import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

type Item = { src: string; label: string };

/** One endless row of arched photos; scrolling the page speeds it up. */
function Row({ items, direction }: { items: Item[]; direction: 1 | -1 }) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLUListElement>(null);
  const offset = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2500, 0, 2500], [5, 0, 5], { clamp: false });
  const x = useTransform(offset, (v) => `${v}px`);

  useAnimationFrame((_, delta) => {
    if (reduced || !track.current) return;
    const half = track.current.scrollWidth / 2;
    let v = offset.get() + direction * -0.035 * delta * (1 + Math.abs(boost.get()));
    if (v <= -half) v += half;
    if (v > 0) v -= half;
    offset.set(v);
  });

  return (
    <div className="overflow-hidden">
      <motion.ul ref={track} className="flex w-max gap-5 py-2 sm:gap-7" style={{ x }}>
        {[...items, ...items].map((it, i) => (
          <li key={i} className="w-40 shrink-0 sm:w-52" aria-hidden={i >= items.length}>
            <div className="arch relative aspect-[3/4] overflow-hidden bg-seaglass">
              <img src={it.src} alt={i < items.length ? it.label : ""} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <p className="mt-2.5 text-center text-sm text-stone">{it.label}</p>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

export function ArchMarquee({ rows }: { rows: [Item[], Item[]] }) {
  return (
    <div className="space-y-8">
      <Row items={rows[0]} direction={1} />
      <Row items={rows[1]} direction={-1} />
    </div>
  );
}
