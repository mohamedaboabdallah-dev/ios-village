import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";
import { Swing } from "./Swing";
import { TiltRooms } from "./TiltRooms";

/** 07:30. Where the dive through the eye lands: the suite, with the sun coming in. */
export function Morning() {
  const { body, sign, details, roomsTitle } = homeV2.wake;
  const { morning } = homeV2.hero;
  const portrait = useMediaQuery("(orientation: portrait)");
  const room = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: room, offset: ["start start", "end start"] });
  const beam = useTransform(scrollYProgress, [0, 1], ["-55%", "75%"]);
  const lift = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section data-chapter="wake" aria-label={chapter("wake").title}>
      {/* the same photo the dive ended on, so the landing is seamless */}
      <div ref={room} className="relative h-svh overflow-hidden bg-ink">
        <motion.img src={portrait ? morning.tall : morning.wide} alt={morning.alt} className="absolute inset-0 h-full w-full object-cover will-change-transform" style={{ y: lift }} />
        {/* a band of morning sun sweeping across the room as you scroll */}
        <motion.div
          className="pointer-events-none absolute -inset-y-20 left-0 w-[70%] will-change-transform"
          style={{ x: beam, background: "linear-gradient(105deg, rgba(255,240,215,0) 20%, rgba(255,240,215,0.32) 48%, rgba(255,248,232,0.42) 52%, rgba(255,240,215,0) 80%)" }}
          aria-hidden
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" aria-hidden />
        <ChapterTitle chapter={chapter("wake")} dark className="absolute bottom-14 left-6 right-6 sm:bottom-20 sm:left-12" />
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-16 px-6 py-24 sm:py-32 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="max-w-md text-xl leading-relaxed text-ink/80">{body}</p>
          {/* the sign, hanging from a nail on the door */}
          <div className="relative mt-14 flex justify-center md:justify-start md:pl-16">
            <span className="absolute left-1/2 top-0 z-10 size-3 -translate-x-1/2 rounded-full bg-stone shadow md:left-[10rem]" aria-hidden />
            <Swing className="w-48 pt-1.5">
              <svg viewBox="0 0 192 40" className="block h-10 w-48" aria-hidden>
                <path d="M96 2 L30 38 M96 2 L162 38" stroke="#5b6386" strokeWidth="1.5" fill="none" />
              </svg>
              <FlyPhoto shot={sign} className="aspect-[3/4] w-48 rounded-2xl shadow-[0_24px_40px_-18px_rgba(16,22,69,0.55)] ring-4 ring-white" />
            </Swing>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-6">
          <FlyPhoto shot={details[0]} radius="9999px 9999px 0 0" className="arch row-span-2 aspect-[3/5]">
            <Caption text={details[0].caption} />
          </FlyPhoto>
          <FlyPhoto shot={details[1]} radius="9999px" className="aspect-square rounded-full">
            <Caption text={details[1].caption} round />
          </FlyPhoto>
          <FlyPhoto shot={details[2]} className="aspect-[4/5] rounded-3xl">
            <Caption text={details[2].caption} />
          </FlyPhoto>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-24 sm:pb-32">
        <h3 className="t-h2 text-navy">{roomsTitle}</h3>
        <div className="mt-10">
          <TiltRooms />
        </div>
      </div>
    </section>
  );
}

function Caption({ text, round = false }: { text: string; round?: boolean }) {
  return (
    <span
      className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-4 pt-10 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 ${
        round ? "text-center" : ""
      }`}
    >
      {text}
    </span>
  );
}
