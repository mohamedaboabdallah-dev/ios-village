"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/hooks";
import { StoryRail } from "../stories/StoryRail";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLenis } from "lenis/react";
import { IntroStory, EYE_END } from "./IntroStory";
import type { IntroStoryContent } from "@/content/intro";
import { FarLayer, FrontLeft, FrontRight, MidLayer, Sailboat, SeaLayer, VB } from "./Village";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeInCubic = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Fade a caption in over [a,b] and out over [c,d]. */
function useCaption(p: MotionValue<number>, a: number, b: number, c?: number, d?: number) {
  const hold = c === undefined || d === undefined;
  const at = hold ? [a, b] : [a, b, c, d];
  const opacity = useTransform(p, at, hold ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, at, hold ? [40, 0] : [40, 0, 0, -40]);
  const filter = useTransform(p, at, hold ? ["blur(8px)", "blur(0px)"] : ["blur(8px)", "blur(0px)", "blur(0px)", "blur(8px)"]);
  return { opacity, y, filter };
}

/** Scroll intro: the IOS eye opens onto either the photo story or the illustrated village. */
export function ScrollIntro({ story }: { story?: IntroStoryContent }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const lenis = useLenis();
  // portrait screens see only the middle of the 16:9 scene, so each half of the village
  // gets anchored to its own screen edge instead
  const portrait = useMediaQuery("(max-aspect-ratio: 1/1)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const still = useMotionValue(story ? 0.99 : 0.9);
  const p = reduced ? still : scrollYProgress;

  // pointer parallax, -1..1, softened
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 18 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      mxRaw.set((e.clientX / window.innerWidth) * 2 - 1);
      myRaw.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, mxRaw, myRaw]);

  /* ---- the eye opens into the scene ---- */
  // the photo story opens the eye quickly (k < 1); the illustrated village takes its time
  const k = story ? EYE_END / 0.3 : 1;
  const open = useTransform(p, (v) => easeInCubic(range(v, 0.03 * k, 0.3 * k)));
  const R = useTransform(open, (t) => 13.5 + t * 150); // hole radius, vmin
  const ring = useTransform(open, (t) => 5.5 * (1 - t));
  const overlay = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${R}vmin, #ffffff calc(${R}vmin + 1px), #ffffff calc(${R}vmin + ${ring}vmin), #1e2a78 calc(${R}vmin + ${ring}vmin + 1px))`;
  const overlayOpacity = useTransform(p, [0.26 * k, 0.32 * k], [1, 0]);
  const irisSize = useMotionTemplate`calc(${R}vmin * 2)`;
  const irisOpacity = useTransform(p, [0.02 * k, 0.11 * k], [1, 0]);
  const pupilScale = useTransform(p, [0, 0.07 * k], [1, 0.2]);
  const pupilX = useTransform(mx, (v) => `${v * 22}%`);
  const pupilY = useTransform(my, (v) => `${v * 22}%`);
  const lettersOpacity = useTransform(p, [0.015 * k, 0.08 * k], [1, 0]);
  const iX = useTransform(p, [0, 0.1 * k], ["0vmin", "-30vmin"]);
  const sX = useTransform(p, [0, 0.1 * k], ["0vmin", "30vmin"]);
  const hintOpacity = useTransform(p, [0, 0.04 * k], [1, 0]);

  /* ---- the scene ---- */
  const sceneScale = useTransform(p, (v) => (story ? 1 : 1.35 - 0.35 * easeInOut(range(v, 0.03, 0.4))));
  const skyT = useTransform(p, (v) => easeInOut(range(v, 0.08, 0.75)));
  const skyTop = useTransform(skyT, [0, 1], ["#16205e", "#86c6e8"]);
  const skyMid = useTransform(skyT, [0, 1], ["#4b5aa3", "#c4e3f1"]);
  const skyLow = useTransform(skyT, [0, 1], ["#f1a98c", "#eef6f8"]);
  const sunY = useTransform(p, [0.04, 0.8], [620, 410]);
  const sunColor = useTransform(skyT, [0, 1], ["#ffb07a", "#fff6dc"]);
  const glowOpacity = useTransform(skyT, [0, 0.5, 1], [0.9, 0.6, 0.35]);

  const farX = useTransform(mx, (v) => v * -6);
  const farY = useTransform(p, [0, 1], [0, -10]);
  const midX = useTransform(() => mx.get() * -14);
  const midY = useTransform(p, [0.1, 0.45, 1], [60, 0, -20]);
  const midScale = useTransform(p, [0.7, 1], [1, 1.12]);
  const frontY = useTransform(p, [0.1, 0.45], ["28%", "0%"]);
  const frontScale = useTransform(p, [0.72, 1], [1, 1.35]);
  const leftX = useTransform(() => {
    const t = easeInOut(range(p.get(), 0.72, 1));
    return `calc(${-t * 55}% + ${mx.get() * -24}px)`;
  });
  const rightX = useTransform(() => {
    const t = easeInOut(range(p.get(), 0.72, 1));
    return `calc(${t * 55}% + ${mx.get() * -24}px)`;
  });
  const boatX = useTransform(p, [0.1, 1], ["38vw", "58vw"]);
  const progressScale = useTransform(p, [0, 1], [0, 1]);

  const c1 = useCaption(p, 0.27, 0.33, 0.44, 0.5);
  const c2 = useCaption(p, 0.5, 0.56, 0.66, 0.72);
  const c3 = useCaption(p, 0.76, 0.84);

  const skip = () => {
    if (lenis) lenis.scrollTo("#book", { offset: -90 });
    else document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={ref} aria-label="Welcome to IOS Village" className={reduced ? "relative h-svh" : story ? "relative h-[1000vh]" : "relative h-[560vh]"}>
      <div className="sticky top-0 h-svh overflow-hidden bg-navy">
        {/* ================= SCENE ================= */}
        <motion.div className="absolute inset-0 origin-[50%_45%]" style={{ scale: sceneScale }}>
          {story ? (
            <IntroStory p={p} story={story} portrait={portrait} />
          ) : (
          <>
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <motion.stop offset="0" stopColor={skyTop} />
                <motion.stop offset="0.6" stopColor={skyMid} />
                <motion.stop offset="1" stopColor={skyLow} />
              </linearGradient>
              <radialGradient id="glow">
                <stop offset="0" stopColor="#fff2d8" stopOpacity="0.9" />
                <stop offset="1" stopColor="#fff2d8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="-200" y="-400" width="2000" height={VB.horizon + 400} fill="url(#sky)" />
            <motion.circle cx="800" cy={sunY} r="260" fill="url(#glow)" style={{ opacity: glowOpacity }} />
            <motion.circle cx="800" cy={sunY} r="62" fill={sunColor} />
          </svg>

          <motion.div className="absolute inset-0" style={{ x: farX, y: farY }}>
            <FarLayer />
          </motion.div>
          <SeaLayer />
          <motion.div className="absolute bottom-[24%] left-0 h-[6vmin] w-[7vmin]" style={{ x: boatX }} aria-hidden>
            <Sailboat />
          </motion.div>
          <motion.div className="absolute inset-0 origin-bottom" style={{ x: midX, y: midY, scale: midScale }}>
            {portrait ? (
              <>
                <div className="absolute inset-y-0 -left-[40vw] right-0" style={{ clipPath: "inset(0 50% 0 40vw)" }}>
                  <MidLayer par="xMinYMax slice" />
                </div>
                <div className="absolute inset-y-0 -right-[40vw] left-0" style={{ clipPath: "inset(0 40vw 0 50%)" }}>
                  <MidLayer par="xMaxYMax slice" />
                </div>
              </>
            ) : (
              <MidLayer />
            )}
          </motion.div>
          <motion.div className="absolute inset-0 origin-bottom-left" style={{ x: leftX, y: frontY, scale: frontScale }}>
            {portrait ? (
              <div className="absolute inset-y-0 -left-[58vw] right-0">
                <FrontLeft par="xMinYMax slice" />
              </div>
            ) : (
              <FrontLeft />
            )}
          </motion.div>
          <motion.div className="absolute inset-0 origin-bottom-right" style={{ x: rightX, y: frontY, scale: frontScale }}>
            {portrait ? (
              <div className="absolute inset-y-0 -right-[58vw] left-0">
                <FrontRight par="xMaxYMax slice" />
              </div>
            ) : (
              <FrontRight />
            )}
          </motion.div>

          {/* captions */}
          <div className="pointer-events-none absolute inset-x-0 top-[17%] px-6 text-center">
            <motion.h1 style={c1} className="t-hero mx-auto max-w-4xl text-white drop-shadow-[0_2px_20px_rgba(16,22,69,0.35)]">
              IOS Village &amp; Hotel
            </motion.h1>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-[18%] px-6 text-center">
            <motion.p style={c2} className="t-h1 font-display mx-auto max-w-3xl text-ink">
              A Greek village, built by hand on Egypt&apos;s North Coast
            </motion.p>
          </div>
          <div className="absolute inset-x-0 top-[16%] px-6 text-center">
            <motion.div style={c3} className="mx-auto max-w-2xl">
              <p className="t-h1 font-display text-ink">Stay in the village</p>
              <p className="t-lede mx-auto mt-4 max-w-md text-ink/80">
                Four room types, two bars and a lane of boutiques, between Diplo 3 and Hacienda Bay.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/booking" className="btn btn-primary">
                  Check availability
                </Link>
                <Link href="/rooms" className="btn btn-light">
                  See the rooms
                </Link>
              </div>
            </motion.div>
          </div>
          </>
          )}
        </motion.div>

        {/* ================= EYE ================= */}
        {!reduced && (
          <>
            <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: overlay, opacity: overlayOpacity }} />
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ width: irisSize, height: irisSize, opacity: irisOpacity }}
            >
              <div className="blink-open relative h-full w-full rounded-full bg-iris">
                <motion.div
                  className="absolute left-1/2 top-1/2 h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2"
                  style={{ scale: pupilScale }}
                >
                  <motion.div className="h-full w-full rounded-full bg-ink" style={{ x: pupilX, y: pupilY }} />
                </motion.div>
              </div>
            </motion.div>
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-sans font-semibold leading-none text-white"
              style={{ opacity: lettersOpacity }}
            >
              <motion.span className="absolute right-[calc(50%+22vmin)] text-[44vmin]" style={{ x: iX }}>
                I
              </motion.span>
              <motion.span className="absolute left-[calc(50%+21vmin)] text-[44vmin]" style={{ x: sX }}>
                S
              </motion.span>
              <span className="absolute top-[calc(50%+24vmin)] text-[3.6vmin] font-normal tracking-[0.28em] text-white/85">
                VILLAGE &amp; HOTEL
              </span>
            </motion.div>
            <motion.p style={{ opacity: hintOpacity }} className="absolute inset-x-0 bottom-6 text-center text-sm text-white/75">
              Scroll to enter the village
            </motion.p>

            {/* progress + skip */}
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10">
              <motion.div className="h-full origin-left bg-iris" style={{ scaleX: progressScale }} />
            </div>
            <button type="button" onClick={skip} className="absolute bottom-6 right-6 rounded-full bg-ink/45 px-4 py-2 text-sm text-white backdrop-blur hover:bg-ink/65">
              Skip intro
            </button>
          </>
        )}

        {/* stories ride along the whole intro */}
        <StoryRail className="absolute inset-x-0 bottom-16 z-30 flex justify-center" />
      </div>
    </section>
  );
}
