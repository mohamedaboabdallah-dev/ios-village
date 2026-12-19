import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { venues } from "@/content/site";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "The village", description: "Bars, a pizza place and independent boutiques inside IOS Village." };

export default function VillagePage() {
  const eat = venues.filter((v) => v.kind === "eat");
  const shop = venues.filter((v) => v.kind === "shop");
  return (
    <>
      <PageHero
        title="The village"
        lede="Built in the style of a Cycladic island town, with lanes of whitewashed walls, blue doors and small squares. Hotel guests step straight out into it."
      />

      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="t-h2 text-navy">Eat and drink</h2>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {eat.map((v) => (
            <li key={v.name}>
              <div className="arch relative aspect-[4/5] bg-white ring-1 ring-navy/10">
                <Image src={v.photo} alt={`${v.name}: ${v.note}`} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              </div>
              <h3 className="t-h3 mt-5">{v.name}</h3>
              <p className="text-stone">{v.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="t-h2 text-navy">Shops and boutiques</h2>
          <p className="mt-4 max-w-lg text-lg text-stone">Fashion, jewellery, designers and a hair and nails salon, a few steps from your door.</p>
          <ul className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {shop.map((v) => (
              <li key={v.name} className="rounded-3xl bg-limewash p-4">
                <div className="relative aspect-[4/3]">
                  <Image src={v.logo ?? v.photo} alt={v.name} fill sizes="300px" className={v.logo ? "object-contain mix-blend-multiply" : "rounded-2xl object-cover"} />
                </div>
                <p className="mt-3 font-display text-lg">{v.name}</p>
                <p className="text-sm text-stone">{v.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-navy py-20 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
          <p className="t-h3 max-w-xl">Have a brand that belongs in the village? We&apos;d like to hear from you.</p>
          <Link href="/contact?subject=Retail%20space" className="btn btn-light">
            Ask about a shop space
          </Link>
        </div>
      </section>
    </>
  );
}
