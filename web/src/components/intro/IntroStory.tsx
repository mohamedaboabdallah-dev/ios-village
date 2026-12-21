import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { createContext, useContext } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { IntroStoryContent } from "@/content/intro";
import { EyeMark } from "../EyeMark";

/*
 * The scroll intro as a photo story. Everything is driven by one progress value p (0..1):
 *
 *   0.00  the IOS eye opens (ScrollIntro) onto the arched front door
 *   0.12  push in through the door ... the lanes open up inside an arch
 *   0.36  a limewash wall rises: three arches of handmade stairs, balconies, terraces
 *   0.49  blue shutters close, then swing open on a room
 *   0.66  a plate-shaped circle opens on dinner
 *   0.79  the boutiques slide past
 *   0.90  dusk, then the lights come on and the story hands over to booking
 */
export const EYE_END = 0.12;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** "visible" while p is inside [a, b], so idle layers cost nothing to paint. */
function useShown(p: MotionValue<number>, a: number, b = 2) {
  return useTransform(p, (v) => (v >= a && v <= b ? "visible" : "hidden"));
}

/** Slow push or pull on a still, eased over [a, b]. */
function useKenBurns(p: MotionValue<number>, a: number, b: number, from: number, to: number) {
  return useTransform(p, (v) => from + (to - from) * easeInOut(range(v, a, b)));
}

/** Phones get the 9:16 versions of the full-screen photos, wide screens the 16:9 ones. */
const Portrait = createContext(false);

export function IntroStory({ p, story, portrait }: { p: MotionValue<number>; story: IntroStoryContent; portrait: boolean }) {
  return (
    <Portrait.Provider value={portrait}>
    <div className="absolute inset-0 overflow-hidden bg-ink">
      <Arrive p={p} story={story} />
      <Lanes p={p} story={story} />
      <Handmade p={p} story={story} portrait={portrait} />
      <Room p={p} story={story} />
      <Dinner p={p} story={story} />
      <Shops p={p} story={story} portrait={portrait} />
      <Night p={p} story={story} />
    </div>
    </Portrait.Provider>
  );
}

/* ---------------------------------------------------------------- arrive */

function Arrive({ p, story }: { p: MotionValue<number>; story: IntroStoryContent }) {
  const s = story.arrive;
  // a gentle settle while the eye opens, then a long push in through the arched door
  const scale = useTransform(p, (v) => (v < EYE_END ? 1.1 - 0.1 * easeOut(range(v, 0, EYE_END)) : 1 + 0.3 * easeInOut(range(v, EYE_END + 0.02, 0.27))));
  const visibility = useShown(p, 0, 0.28);
  return (
    <motion.div className="absolute inset-0" style={{ visibility }}>
      <motion.div className="absolute inset-0 origin-[50%_32%]" style={{ scale }}>
        <WholePhoto photo={s.photo} priority />
      </motion.div>
      <Scrim />
      <Caption p={p} from={EYE_END - 0.02} to={0.2}>
        <Words p={p} from={EYE_END - 0.02} to={0.2} text={s.title} as="h1" className="t-hero" />
        <Fade p={p} from={EYE_END + 0.01} to={0.2} className="t-lede mt-3 text-white/90">
          {s.caption}
        </Fade>
      </Caption>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- lanes, through an arch */

const ARCH_W = 36; // vmin
const ARCH_H = 54; // vmin
const ARCH_GROW = 16; // final scale: enough for the curve to clear a tall phone screen

function Lanes({ p, story }: { p: MotionValue<number>; story: IntroStoryContent }) {
  const s = story.lanes;
  const a = 0.175;
  const b = 0.275;
  const grow = useTransform(p, (v) => 0.25 * Math.pow(ARCH_GROW / 0.25, easeInOut(range(v, a, b))));
  const kb = useKenBurns(p, a, 0.42, 1.12, 1.0);
  const inner = useTransform(() => kb.get() / grow.get());
  const opacity = useTransform(p, [a, a + 0.012], [0, 1]);
  const visibility = useShown(p, a, 0.43);
  return (
    <motion.div className="absolute inset-0" style={{ visibility }}>
      <motion.div
        className="absolute left-1/2 top-1/2 overflow-hidden rounded-t-full shadow-[0_0_0_1.2vmin_#f3f6f7]"
        style={{ width: `${ARCH_W}vmin`, height: `${ARCH_H}vmin`, marginLeft: `-${ARCH_W / 2}vmin`, marginTop: `-${ARCH_H / 2}vmin`, scale: grow, opacity }}
      >
        <motion.div className="absolute h-svh w-screen" style={{ left: "calc(50% - 50vw)", top: "calc(50% - 50svh)", scale: inner }}>
          <WholePhoto photo={s.photo} />
        </motion.div>
      </motion.div>
      <Scrim />
      <Caption p={p} from={0.25} to={0.345}>
        <Words p={p} from={0.25} to={0.345} text={s.caption} className="t-h1 font-display mx-auto max-w-4xl" />
      </Caption>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- handmade: three arches on a limewash wall */

function Handmade({ p, story, portrait }: { p: MotionValue<number>; story: IntroStoryContent; portrait: boolean }) {
  const s = story.handmade;
  const wall = useTransform(p, (v) => `${(1 - easeOut(range(v, 0.355, 0.41))) * 105}%`);
  const visibility = useShown(p, 0.35, 0.56);
  return (
    <motion.div className="absolute inset-0" style={{ visibility }}>
      <motion.div className="absolute inset-0 bg-limewash" style={{ y: wall }}>
        {/* scalloped top edge, the same arcade as the page heroes */}
        <div aria-hidden className="absolute inset-x-0 -top-[5vmin] h-[5vmin] bg-[radial-gradient(circle_at_50%_100%,#f3f6f7_68%,transparent_70%)] bg-[length:10vmin_10vmin] bg-repeat-x" />
        <div className="absolute inset-x-0 top-[13%] px-6 text-center text-navy">
          <Words p={p} from={0.395} to={0.52} text={s.caption} className="t-h2 font-display mx-auto max-w-4xl" />
        </div>
        <div className={`absolute inset-x-0 flex items-end justify-center ${portrait ? "bottom-[30%] gap-2 px-2" : "bottom-[25%] gap-[2.5vw]"}`}>
          {s.photos.map((ph, i) => (
            <HandmadeArch key={ph.src} p={p} i={i} src={ph.src} alt={ph.alt} portrait={portrait} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function HandmadeArch({ p, i, src, alt, portrait }: { p: MotionValue<number>; i: number; src: string; alt: string; portrait: boolean }) {
  const a = 0.375 + i * 0.022;
  const rise = useTransform(p, (v) => {
    const t = easeOut(range(v, a, a + 0.05));
    const drift = range(v, 0.43, 0.55) * (i === 1 ? -6 : 3);
    return `${(1 - t) * 70 + drift}vh`;
  });
  const kb = useKenBurns(p, a, 0.55, 1.08, 1.0);
  const tall = i === 1;
  const size = portrait ? (tall ? "w-[36vw] h-[46vw]" : "w-[29vw] h-[37vw]") : tall ? "w-[min(26vw,40vh)] h-[44vh]" : "w-[min(22vw,34vh)] h-[37vh]";
  return (
    <motion.div className={`arch relative shrink-0 bg-seaglass shadow-[0_30px_60px_-30px_rgba(16,22,69,0.45)] ${size}`} style={{ y: rise }}>
      <motion.div className="absolute inset-0" style={{ scale: kb }}>
        <Image quality={90} src={src} alt={alt} fill sizes="(max-aspect-ratio: 1/1) 34vw, 24vw" className="object-cover" />
      </motion.div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- room, behind blue shutters */

function Room({ p, story }: { p: MotionValue<number>; story: IntroStoryContent }) {
  const s = story.room;
  const close = useTransform(p, (v) => easeOut(range(v, 0.49, 0.535)));
  const open = useTransform(p, (v) => easeInOut(range(v, 0.55, 0.605)));
  const leftX = useTransform(close, (t) => `${(t - 1) * 100}%`);
  const rightX = useTransform(close, (t) => `${(1 - t) * 100}%`);
  const leftRot = useTransform(open, (t) => t * -112);
  const rightRot = useTransform(open, (t) => t * 112);
  const shade = useTransform(open, [0, 1], [0, 0.5]);
  const roomOn = useTransform(p, (v) => (v >= 0.535 ? 1 : 0));
  const kb = useKenBurns(p, 0.54, 0.7, 1.08, 1.0);
  const insetX = useTransform(p, (v) => `${(1 - easeOut(range(v, 0.6, 0.64))) * 60}vw`);
  const insetRot = useTransform(p, [0.6, 0.64], [8, -3]);
  const visibility = useShown(p, 0.49, 0.73);
  return (
    <motion.div className="absolute inset-0 [perspective:1800px]" style={{ visibility }}>
      <motion.div className="absolute inset-0" style={{ opacity: roomOn }}>
        <motion.div className="absolute inset-0" style={{ scale: kb }}>
          <WholePhoto photo={s.photo} />
        </motion.div>
        <Scrim />
        <motion.figure
          className="absolute right-[6vw] top-[40%] w-[38vw] max-w-[300px] rounded-t-full bg-limewash p-[1vmin] shadow-[0_30px_60px_-20px_rgba(16,22,69,0.55)] sm:top-[34%] sm:w-[20vw]"
          style={{ x: insetX, rotate: insetRot }}
        >
          <div className="arch relative aspect-[5/6]">
            <Image quality={90} src={s.inset.src} alt={s.inset.alt} fill sizes="300px" className="object-cover" />
          </div>
        </motion.figure>
        <Caption p={p} from={0.585} to={0.67}>
          <Words p={p} from={0.585} to={0.67} text={s.caption} className="t-h1 font-display mx-auto max-w-4xl" />
          <Fade p={p} from={0.6} to={0.67} className="t-lede mt-3 text-white/90">
            {s.note}
          </Fade>
        </Caption>
      </motion.div>
      <Shutter x={leftX} rotateY={leftRot} side="left" shade={shade} />
      <Shutter x={rightX} rotateY={rightRot} side="right" shade={shade} />
    </motion.div>
  );
}

function Shutter({ x, rotateY, side, shade }: { x: MotionValue<string>; rotateY: MotionValue<number>; side: "left" | "right"; shade: MotionValue<number> }) {
  return (
    <motion.div
      aria-hidden
      className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
      style={{ x, rotateY, transformStyle: "preserve-3d" }}
    >
      <div
        className="absolute inset-0 border-[1.6vmin] border-[#2350a0]"
        style={{
          // louvred slats
          background: "repeating-linear-gradient(180deg, #2c5eb5 0 3.4vh, #1d4790 3.4vh 3.9vh, #2c5eb5 3.9vh 4.2vh)",
        }}
      />
      <div className={`absolute inset-y-0 w-[0.6vmin] bg-[#163a78] ${side === "left" ? "right-0" : "left-0"}`} />
      <div className={`absolute top-1/2 h-[7vmin] w-[1.4vmin] -translate-y-1/2 rounded-full bg-[#c9a75a] ${side === "left" ? "right-[3vmin]" : "left-[3vmin]"}`} />
      {side === "left" && (
        // the evil eye that hangs on every Greek door, on a thread from the top of the shutter
        <div className="absolute right-[1.5vmin] top-0 flex h-[30%] flex-col items-center">
          <div className="w-px flex-1 bg-white/70" />
          <EyeMark className="size-[8vmin] drop-shadow-[0_6px_10px_rgba(16,22,69,0.45)]" />
        </div>
      )}
      <motion.div className="absolute inset-0 bg-ink" style={{ opacity: shade }} />
    </motion.div>
  );
}

/* ---------------------------------------------------------------- dinner, through a plate */

function Dinner({ p, story }: { p: MotionValue<number>; story: IntroStoryContent }) {
  const s = story.dinner;
  const r = useTransform(p, (v) => `circle(${easeInOut(range(v, 0.665, 0.725)) * 95}vmax at 50% 52%)`);
  const kb = useKenBurns(p, 0.665, 0.81, 1.2, 1.0);
  const rot = useTransform(p, [0.665, 0.81], [-3, 0]);
  const insetX = useTransform(p, (v) => `${(easeOut(range(v, 0.735, 0.775)) - 1) * 60}vw`);
  const insetRot = useTransform(p, [0.735, 0.775], [-8, 3]);
  const visibility = useShown(p, 0.665, 0.84);
  return (
    <motion.div className="absolute inset-0" style={{ visibility, clipPath: r }}>
      <motion.div className="absolute inset-0" style={{ scale: kb, rotate: rot }}>
        <WholePhoto photo={s.photo} />
      </motion.div>
      <Scrim />
      <motion.figure
        className="absolute left-[6vw] top-[44%] w-[38vw] max-w-[280px] rounded-t-full bg-limewash p-[1vmin] shadow-[0_30px_60px_-20px_rgba(16,22,69,0.55)] sm:top-[36%] sm:w-[18vw]"
        style={{ x: insetX, rotate: insetRot }}
      >
        <div className="arch relative aspect-[5/6]">
          <Image quality={90} src={s.inset.src} alt={s.inset.alt} fill sizes="280px" className="object-cover" />
        </div>
      </motion.figure>
      <Caption p={p} from={0.715} to={0.8}>
        <Words p={p} from={0.715} to={0.8} text={s.caption} className="t-h1 font-display mx-auto max-w-4xl" />
      </Caption>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- boutiques slide past */

function Shops({ p, story, portrait }: { p: MotionValue<number>; story: IntroStoryContent; portrait: boolean }) {
  const s = story.shops;
  const n = s.photos.length;
  const itemW = portrait ? 64 : 26; // vw
  const gap = portrait ? 4 : 2.2;
  const total = n * itemW + (n - 1) * gap;
  const startX = portrait ? 30 : 45;
  const endX = 100 - total - (portrait ? 6 : 8);
  const panel = useTransform(p, (v) => `${(1 - easeOut(range(v, 0.785, 0.825))) * 100}%`);
  const strip = useTransform(p, (v) => `${startX + (endX - startX) * range(v, 0.795, 0.92)}vw`);
  const visibility = useShown(p, 0.78, 0.95);
  return (
    <motion.div className="absolute inset-0 overflow-hidden bg-navy" style={{ x: panel, visibility }}>
      <div className="absolute inset-x-0 top-[13%] px-6 text-center text-white">
        <Words p={p} from={0.815} to={0.915} text={s.caption} className="t-h1 font-display mx-auto max-w-5xl" />
      </div>
      <motion.ul className="absolute bottom-[25%] left-0 flex items-end" style={{ x: strip, gap: `${gap}vw` }}>
        {s.photos.map((ph, i) => (
          <ShopArch key={ph.id} p={p} i={i} src={ph.src} alt={ph.alt} w={itemW} portrait={portrait} />
        ))}
      </motion.ul>
    </motion.div>
  );
}

function ShopArch({ p, i, src, alt, w, portrait }: { p: MotionValue<number>; i: number; src: string; alt: string; w: number; portrait: boolean }) {
  // alternate heights and a little counter-drift inside each frame, like walking past windows
  const inner = useTransform(p, [0.795, 0.92], ["-4%", "4%"]);
  const h = portrait ? (i % 2 ? 30 : 34) : i % 2 ? 38 : 45;
  return (
    <li className="arch relative shrink-0 bg-ink" style={{ width: `${w}vw`, height: `${h}vh` }}>
      <motion.div className="absolute inset-y-0 -inset-x-[5%]" style={{ x: inner }}>
        <Image quality={90} src={src} alt={alt} fill sizes="(max-aspect-ratio: 1/1) 60vw, 25vw" className="object-cover" />
      </motion.div>
    </li>
  );
}

/* ---------------------------------------------------------------- dusk, then night and the hand-off */

function Night({ p, story }: { p: MotionValue<number>; story: IntroStoryContent }) {
  const dusk = useTransform(p, [0.905, 0.93], [0, 1]);
  const night = useTransform(p, [0.945, 0.975], [0, 1]);
  const duskKb = useKenBurns(p, 0.905, 0.98, 1.06, 1.0);
  const nightKb = useKenBurns(p, 0.945, 1, 1.06, 1.0);
  const visibility = useShown(p, 0.9);
  return (
    <motion.div className="absolute inset-0" style={{ visibility }}>
      <motion.div className="absolute inset-0" style={{ opacity: dusk }}>
        <motion.div className="absolute inset-0" style={{ scale: duskKb }}>
          <WholePhoto photo={story.dusk.photo} />
        </motion.div>
      </motion.div>
      <motion.div className="absolute inset-0" style={{ opacity: night }}>
        <motion.div className="absolute inset-0" style={{ scale: nightKb }}>
          <WholePhoto photo={story.night.photo} />
        </motion.div>
      </motion.div>
      <motion.div className="absolute inset-0" style={{ opacity: dusk }}>
        <Scrim strong />
      </motion.div>
      <Caption p={p} from={0.92} to={0.955}>
        <Words p={p} from={0.92} to={0.955} text={story.dusk.caption} className="t-h1 font-display mx-auto max-w-4xl" />
      </Caption>
      <Caption p={p} from={0.962} interactive>
        <Words p={p} from={0.962} text={story.night.caption} className="t-h1 font-display" />
        <Fade p={p} from={0.968} className="t-lede mx-auto mt-4 max-w-md text-white/85">
          {story.night.lede}
        </Fade>
        <Fade p={p} from={0.972} className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/booking" className="btn btn-light">
            Check availability
          </Link>
          <Link href="/gallery" className="btn btn-ghost text-white">
            See the gallery
          </Link>
        </Fade>
      </Caption>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- photos */

type Still = { src: string; alt: string; w: number; h: number; wide?: string; tall?: string };

/**
 * A photo shown whole: the sharp photo at full height in the middle, on a soft, darkened copy of
 * itself that fills the rest of the screen, with the edges feathered so there is no seam.
 * (The photos are square; covering a wide screen with them would cut off half of each.)
 */
function WholePhoto({ photo, priority }: { photo: Still; priority?: boolean }) {
  const portrait = useContext(Portrait);
  const fitted = portrait ? photo.tall : photo.wide;
  if (fitted) {
    return <Image key={fitted} quality={90} src={fitted} alt={photo.alt} fill priority={priority} sizes="100vw" className="object-cover" />;
  }
  const ratio = photo.w / photo.h;
  return (
    <>
      <Image src={photo.src} alt="" aria-hidden fill sizes="40vw" priority={priority} className="scale-110 object-cover blur-2xl brightness-[0.6] saturate-[1.15]" />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent),linear-gradient(to_bottom,transparent,#000_5%,#000_95%,transparent)]"
        style={{ width: `min(100vw, ${100 * ratio}svh)`, aspectRatio: `${photo.w} / ${photo.h}` }}
      >
        <Image quality={90} src={photo.src} alt={photo.alt} fill priority={priority} sizes={`min(100vw, ${Math.round(100 * ratio)}vh)`} className="object-cover" />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- type */

function Scrim({ strong }: { strong?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${strong ? "from-ink/70 via-ink/25 to-ink/55" : "from-ink/55 via-transparent to-ink/35"}`}
    />
  );
}

/** A caption block pinned near the top; only visible inside its window. */
function Caption({ p, from, to, interactive, children }: { p: MotionValue<number>; from: number; to?: number; interactive?: boolean; children: React.ReactNode }) {
  const visibility = useShown(p, from, to ?? 2);
  return (
    <motion.div
      style={{ visibility }}
      className={`absolute inset-x-0 top-[13%] px-6 text-center text-white drop-shadow-[0_2px_18px_rgba(16,22,69,0.55)] ${interactive ? "" : "pointer-events-none"}`}
    >
      {children}
    </motion.div>
  );
}

const IN = 0.014; // how long one word takes to rise
const STAGGER = 0.0035;
const OUT = 0.01;

/** Words rise one by one out of a mask, then lift away together. */
function Words({ p, from, to, text, className = "", as = "p" }: { p: MotionValue<number>; from: number; to?: number; text: string; className?: string; as?: "p" | "h1" }) {
  const words = text.split(" ");
  // keep the entrance inside the window, whatever the word count
  const stagger = to === undefined ? STAGGER : Math.min(STAGGER, Math.max(0, (to - from - IN - OUT * 2) / Math.max(1, words.length - 1)));
  const Tag = as === "h1" ? motion.h1 : motion.p;
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden>
          {i > 0 && " "}
          <Word p={p} a={from + i * stagger} to={to}>
            {w}
          </Word>
        </span>
      ))}
    </Tag>
  );
}

function Word({ p, a, to, children }: { p: MotionValue<number>; a: number; to?: number; children: string }) {
  const y = useTransform(p, (v) => {
    const inT = easeOut(range(v, a, a + IN));
    const outT = to === undefined ? 0 : easeInOut(range(v, to - OUT, to));
    return `${(1 - inT) * 110 - outT * 110}%`;
  });
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] align-top leading-[1.12]">
      <motion.span className="inline-block" style={{ y }}>
        {children}
      </motion.span>
    </span>
  );
}

function Fade({ p, from, to, className, children }: { p: MotionValue<number>; from: number; to?: number; className?: string; children: React.ReactNode }) {
  const at = to === undefined ? [from, from + 0.012] : [from, from + 0.012, to - OUT, to];
  const opacity = useTransform(p, at, to === undefined ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, at, to === undefined ? [18, 0] : [18, 0, 0, -12]);
  return (
    <motion.div className={className} style={{ opacity, y }}>
      {children}
    </motion.div>
  );
}
