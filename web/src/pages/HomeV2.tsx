import Link from "@/components/ui/Link";
import { ShutterHero } from "@/components/v2/ShutterHero";
import { LouvreReveal } from "@/components/v2/LouvreReveal";
import { LanternNight } from "@/components/v2/LanternNight";
import { TiltRooms } from "@/components/v2/TiltRooms";
import { ArchMarquee } from "@/components/v2/ArchMarquee";
import { BlueDoor } from "@/components/v2/BlueDoor";
import { FindUs, KindWords } from "@/components/HomeSections";
import { homeV2 } from "@/content/homeV2";
import { site } from "@/content/site";
import { usePageMeta } from "@/lib/meta";

/** Home v2, "Open the shutters": the same village told with windows, louvres and lanterns. */
export default function HomeV2() {
  usePageMeta(undefined, `${site.name}: a hand-built Greek village on Egypt's North Coast. Open the shutters and look around.`);

  return (
    <>
      <ShutterHero />

      <section className="mx-auto max-w-3xl px-6 py-24 text-center sm:py-32">
        <h2 className="t-h2 text-navy">Built as a village, run like a home</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ink/80">
          In {site.founded} the founders built a whole Greek-style village by hand at Kilo 129: whitewashed lanes, blue doors and little
          squares. Today it is a small hotel with the feel of a private house.
        </p>
      </section>

      <LouvreReveal />

      <section className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="t-h2 text-navy">Pick a room to wake up in</h2>
          <Link href="/rooms" className="btn btn-ghost">
            Compare all rooms
          </Link>
        </div>
        <div className="mt-12">
          <TiltRooms />
        </div>
      </section>

      <LanternNight />

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="t-h2 text-navy">Shops and tables along the lanes</h2>
          <p className="mt-4 max-w-xl text-lg text-stone">Boutiques, bars and restaurants, from Greek mezze to Korean barbecue, all a short walk from your door.</p>
        </div>
        <div className="mt-12">
          <ArchMarquee rows={[homeV2.marquee.shops, homeV2.marquee.tables]} />
        </div>
      </section>

      <BlueDoor />
      <KindWords />
      <FindUs />
    </>
  );
}
