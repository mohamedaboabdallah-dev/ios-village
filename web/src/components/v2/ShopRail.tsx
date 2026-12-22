import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";
import { Swing } from "./Swing";

/** A wooden coat hanger with its hook, drawn to sit on the rail. */
function Hanger() {
  return (
    <svg viewBox="0 0 120 54" className="mx-auto -mb-1 block h-[54px] w-[120px]" aria-hidden>
      <path d="M60 22 C60 14 66 12 66 7 C66 2 61 0 58 2" fill="none" stroke="#9aa1bd" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 22 L8 48 Q4 52 10 52 L110 52 Q116 52 112 48 Z" fill="#b98a5e" stroke="#8a6040" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** 16:00. The boutiques: photos hung on a clothes rail that sway as you brush past them. */
export function ShopRail() {
  const { body, rail } = homeV2.shops;
  return (
    <section data-chapter="shops" aria-label={chapter("shops").title} className="overflow-hidden bg-limewash py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <ChapterTitle chapter={chapter("shops")} body={body} />
      </div>

      <div className="mt-16 overflow-x-auto pb-10 [scrollbar-width:none]">
        <div className="relative mx-auto w-max px-6 sm:px-12">
          {/* the rail */}
          <div className="absolute inset-x-0 top-1 h-2.5 rounded-full bg-gradient-to-b from-[#e3e6ef] via-[#9aa1bd] to-[#6b7194] shadow-[0_6px_12px_-4px_rgba(16,22,69,0.4)]" aria-hidden />
          <ul className="flex gap-3 sm:gap-5">
            {rail.map((s, i) => (
              <li key={s.id}>
                <Swing delay={i * 0.08} pivot="50% 3px" className="w-40 sm:w-48">
                  <Hanger />
                  <FlyPhoto shot={s} radius="10px 10px 22px 22px" className="aspect-[3/4] rounded-b-[22px] rounded-t-[10px] shadow-[0_30px_40px_-24px_rgba(16,22,69,0.6)]">
                    {/* the price-tag style label */}
                    <span className="absolute right-3 top-3 rotate-6 rounded-md bg-white px-2.5 py-1 text-xs text-navy shadow">{s.caption}</span>
                  </FlyPhoto>
                </Swing>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
