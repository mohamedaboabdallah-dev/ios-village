import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, roomAmenities, rooms } from "@/content/site";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Rooms & suites", description: "Two suites and two classic rooms inside IOS Village, North Coast, Egypt." };

export default function RoomsPage() {
  return (
    <>
      <PageHero title="Rooms and suites" lede="Every room sleeps two adults and comes with the same essentials. What changes is the space, the view and the balcony." />

      <div className="mx-auto max-w-6xl space-y-28 px-6 py-24">
        {rooms.map((r, i) => (
          <article key={r.slug} className={`grid items-center gap-10 md:grid-cols-2 md:gap-20 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <Link href={`/rooms/${r.slug}`} className="arch relative block aspect-[4/5] max-h-[620px] bg-seaglass">
              <Image src={r.image} alt={`${r.name} interior`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 hover:scale-105" />
            </Link>
            <div>
              <h2 className="t-h2 text-navy">{r.name}</h2>
              <p className="mt-5 max-w-md text-lg text-ink/85">{r.description}</p>
              <dl className="mt-8 grid max-w-md grid-cols-2 gap-y-4 border-t border-navy/15 pt-6">
                <dt className="text-stone">View</dt>
                <dd>{r.view}</dd>
                <dt className="text-stone">Beds</dt>
                <dd>{r.beds}</dd>
                <dt className="text-stone">Sleeps</dt>
                <dd>Up to {r.maxAdults} adults</dd>
                <dt className="text-stone">From</dt>
                <dd>{formatPrice(r.priceFrom)} a night</dd>
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/booking?room=${r.slug}`} className="btn btn-primary">
                  Book the {r.name}
                </Link>
                <Link href={`/rooms/${r.slug}`} className="btn btn-ghost text-navy">
                  Room details
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[0.8fr_1.2fr]">
          <h2 className="t-h3 text-navy">Included in every room</h2>
          <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {roomAmenities.map((a) => (
              <li key={a} className="flex items-baseline gap-3">
                <span className="size-2 shrink-0 translate-y-[-2px] rounded-full bg-iris ring-[3px] ring-iris/20" aria-hidden />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
