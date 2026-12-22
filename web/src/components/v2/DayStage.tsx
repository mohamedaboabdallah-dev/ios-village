import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2, type Scene } from "@/content/homeV2";
import { FlyPhoto } from "./fly";
import { SceneEffect } from "./SceneEffects";
import { StageClock } from "./StageClock";
import { EyeDive } from "./EyeDive";
import { Swing } from "./Swing";

const { scenes } = homeV2;
const N = scenes.length;
/** share of each hour spent holding still before the clock sweeps on to the next */
const HOLD = 0.45;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
/** how far the sweep into the next scene has got, from a scene's local progress */
const sweepOf = (local: number) => smooth(clamp01((local - HOLD) / (1 - HOLD)));

/** scrolling, in screen heights: the dive through the eye, then each hour of the day */
const DIVE = 110;
const HOUR = 115;
const DIVE_SHARE = DIVE / (DIVE + N * HOUR);

/**
 * One scene's backdrop: its photo (slowly drifting closer) or its plain backdrop. The incoming
 * scene is revealed by a wedge that sweeps round from the clock, like its hand.
 */
function Backdrop({ scene, k, pos, portrait }: { scene: Scene; k: number; pos: MotionValue<number>; portrait: boolean }) {
  const scale = useTransform(pos, (v) => 1.1 - 0.1 * clamp01((v - k + 1) / 2));
  const mask = useTransform(pos, (v) => {
    if (v >= k) return "none";
    const a = sweepOf(v - (k - 1)) * 360;
    if (a <= 0) return "linear-gradient(transparent, transparent)";
    return `conic-gradient(from 0deg at var(--cx) var(--cy), #000 ${Math.max(a - 14, 0)}deg, transparent ${a}deg)`;
  });
  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      {scene.photo ? (
        <motion.img
          src={portrait ? scene.photo.tall : scene.photo.wide}
          alt={scene.photo.alt}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ scale }}
        />
      ) : (
        <div className="absolute inset-0" style={{ background: scene.backdrop }} />
      )}
    </motion.div>
  );
}

/**
 * A scene's words, moving with the scroll like ordinary page content: they rise up from below
 * while the scene sweeps in, rest while you read, then carry on upwards and fade as the next
 * hour arrives. `t` is the whole film's position: -1 to 0 is the dive, then 0, 1, 2... the hours.
 */
/** how far into the morning's hold its words take to rise in, once the dive is over */
const FIRST = 0.16;

function SceneText({ scene, k, t }: { scene: Scene; k: number; t: MotionValue<number> }) {
  const enter = 1 - HOLD; // the length of the sweep that brings this scene in
  const y = useTransform(t, (v) => {
    const l = v - k;
    // the morning's words wait for the dive to end (they would sit behind the eye), then rise in
    if (k === 0) return l < FIRST ? `${(1 - Math.max(l, 0) / FIRST) * 6 - 4 * (Math.max(l, 0) / HOLD)}svh` : `${-(l / HOLD) * 4}svh`;
    if (l < 0) return `${(-l / enter) * 22}svh`;
    if (l <= HOLD) return `${-(l / HOLD) * 4}svh`;
    return `${-4 - ((l - HOLD) / (1 - HOLD)) * 34}svh`;
  });
  const opacity = useTransform(t, (v) => {
    const l = v - k;
    if (k === N - 1 && l > 0) return 1;
    if (k === 0 && l <= HOLD) return smooth(clamp01(l / FIRST));
    // the old words are gone by 40% of the sweep; the new ones fade in over its second half
    if (l < 0) return clamp01(1 + l / (enter * 0.5));
    return clamp01(1 - (l - HOLD) / ((1 - HOLD) * 0.4));
  });
  const dark = !scene.light;
  return (
    <motion.div
      className="pointer-events-none absolute inset-x-6 bottom-[calc(6rem+2.5rem)] z-20 max-w-2xl will-change-transform sm:bottom-[calc(9rem+4rem)] sm:left-10"
      style={{ y, opacity, textShadow: dark ? "0 2px 18px rgba(16,22,69,0.55), 0 1px 3px rgba(16,22,69,0.4)" : undefined }}
    >
      <h2 className={`t-h1 ${dark ? "text-white" : "text-navy"}`}>{scene.title}</h2>
      <p className={`mt-4 max-w-lg text-lg leading-relaxed sm:text-xl ${dark ? "text-white/95" : "text-ink/85"}`}>{scene.body}</p>
    </motion.div>
  );
}

// how each of a scene's photos is framed, in order
const frames = [
  { cls: "arch aspect-[3/4]", radius: "9999px 9999px 0 0", tilt: -3 },
  { cls: "aspect-square rounded-full", radius: "9999px", tilt: 4 },
  { cls: "aspect-[4/5] rounded-[28px]", radius: "28px", tilt: -2 },
];

/** The scene's smaller photos (and reel), floating in from below and drifting out above. */
function SceneShots({ scene }: { scene: Scene }) {
  if (scene.effect === "rail" || (!scene.shots.length && !scene.video)) return null;
  const items: ({ kind: "video" } | { kind: "shot"; i: number })[] = [...(scene.video ? [{ kind: "video" as const }] : []), ...scene.shots.map((_, i) => ({ kind: "shot" as const, i }))];
  return (
    <div className="absolute right-4 top-[13svh] z-10 flex gap-3 sm:right-[5vw] sm:top-[calc(50%+2rem)] sm:-translate-y-1/2 sm:flex-col sm:items-end sm:gap-5">
      {items.map((it, n) => (
        <motion.div
          key={it.kind === "video" ? "video" : scene.shots[it.i].id}
          className={`${n > 1 ? "hidden sm:block" : ""} ${n === 1 ? "sm:mr-[7vw]" : ""}`}
          initial={{ opacity: 0, y: 70, rotate: n % 2 ? 9 : -9, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, rotate: frames[n % 3].tilt, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.94, transition: { duration: 0.3, delay: n * 0.03 } }}
          transition={{ type: "spring", stiffness: 90, damping: 15, delay: 0.15 + n * 0.1 }}
        >
          {it.kind === "video" && scene.video ? (
            <div
              className={`overflow-hidden ring-4 ring-white/80 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.7)] ${
                scene.effect === "lantern" ? "aspect-square w-[28vw] rounded-full sm:w-[clamp(130px,min(13vw,24svh),210px)]" : "aspect-[9/16] w-[28vw] rounded-[26px] sm:w-[clamp(130px,min(13vw,22svh),200px)]"
              }`}
            >
              <video src={scene.video.src} poster={scene.video.poster} muted loop autoPlay playsInline className="h-full w-full object-cover" aria-label={scene.video.title} />
            </div>
          ) : it.kind === "shot" ? (
            <ShotFrame scene={scene} i={it.i} n={n} />
          ) : null}
        </motion.div>
      ))}
    </div>
  );
}

function ShotFrame({ scene, i, n }: { scene: Scene; i: number; n: number }) {
  const s = scene.shots[i];
  const f = frames[n % 3];
  const photo = (
    <FlyPhoto shot={s} radius={f.radius} className={`${f.cls} w-[28vw] ring-4 ring-white/80 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.7)] sm:w-[clamp(120px,min(12vw,22svh),190px)]`}>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-3 pt-8 text-center text-xs text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {s.caption}
      </span>
    </FlyPhoto>
  );
  // the do-not-disturb sign hangs from the door handle and swings
  if (scene.id === "wake" && i === 0) {
    return (
      <Swing pivot="50% -14px">
        <span className="mx-auto mb-1 block h-3 w-8 rounded-t-full border-2 border-b-0 border-white/80" aria-hidden />
        {photo}
      </Swing>
    );
  }
  return photo;
}

/**
 * The whole day on one stage. It opens with the eye laid over the first scene; diving through
 * its pupil lands straight in the morning, and the words, photos and clock arrive. From there,
 * scrolling moves the clock forward: each hour holds for a moment, then the next hour's photo
 * sweeps in round the clock while the words and photos change over.
 */
export function DayStage() {
  const ref = useRef<HTMLElement>(null);
  const portrait = useMediaQuery("(orientation: portrait)");
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const dive = useTransform(p, (v) => clamp01(v / DIVE_SHARE));
  // the last scene gets a hold too, so the page ends on it rather than mid-sweep
  const pos = useTransform(p, (v) => Math.min(clamp01((v - DIVE_SHARE) / (1 - DIVE_SHARE)) * (N - 1 + HOLD), N - 1));
  // the whole film on one line: -1 to 0 is the dive, then 0, 1, 2... the hours
  const t = useTransform([dive, pos] as MotionValue<number>[], ([d, q]: number[]) => (d < 1 ? d - 1 : q));
  const [arrived, setArrived] = useState(false);
  useMotionValueEvent(dive, "change", (v) => setArrived(v >= 0.999));

  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(0);
  useMotionValueEvent(pos, "change", (v) => {
    const i = Math.min(Math.floor(v), N - 1);
    setIdx(i);
    setShown(i < N - 1 && sweepOf(v - i) > 0.5 ? i + 1 : i);
  });

  const minutes = useTransform(pos, (v) => {
    const i = Math.min(Math.floor(v), N - 1);
    if (i >= N - 1) return scenes[N - 1].at;
    const l = v - i;
    return scenes[i].at + (scenes[i + 1].at - scenes[i].at) * (0.25 * l + 0.75 * sweepOf(l));
  });
  const day = useTransform(pos, (v) => v / (N - 1));
  const scene = scenes[shown];

  return (
    <section ref={ref} aria-label="A day at IOS, hour by hour" className="relative" style={{ height: `${DIVE + N * HOUR}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-ink [--cx:64px] [--cy:calc(100%_-_64px)] sm:[--cx:112px] sm:[--cy:calc(100%_-_112px)]">
        <Backdrop key={scenes[idx].id} scene={scenes[idx]} k={idx} pos={pos} portrait={portrait} />
        {idx < N - 1 && <Backdrop key={scenes[idx + 1].id} scene={scenes[idx + 1]} k={idx + 1} pos={pos} portrait={portrait} />}

        <AnimatePresence>{arrived && scene.effect && <SceneEffect key={scene.id} scene={scene} k={shown} pos={pos} />}</AnimatePresence>

        {/* keep the words readable on any photo */}
        <AnimatePresence>
          {arrived && !scene.light && (
            <motion.div
              key="scrim"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(16,22,69,0.88)_0%,rgba(16,22,69,0.55)_35%,rgba(16,22,69,0.15)_60%,rgba(16,22,69,0)_75%),linear-gradient(to_right,rgba(16,22,69,0.45)_0%,rgba(16,22,69,0)_55%)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              aria-hidden
            />
          )}
        </AnimatePresence>

        {scenes.map((sc, k) => (
          <SceneText key={sc.id} scene={sc} k={k} t={t} />
        ))}
        <AnimatePresence>{arrived && <SceneShots key={scene.id} scene={scene} />}</AnimatePresence>

        <AnimatePresence>
          {arrived && (
            <motion.div key="clock" className="pointer-events-none absolute inset-0 z-30" style={{ transformOrigin: "0% 100%" }} initial={{ opacity: 0, scale: 0.6, x: -30 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 140, damping: 18 }}>
              <StageClock minutes={minutes} day={day} />
            </motion.div>
          )}
        </AnimatePresence>

        <EyeDive p={dive} />
      </div>
    </section>
  );
}
