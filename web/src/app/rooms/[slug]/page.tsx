import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatPrice, getRoom, roomAmenities, rooms } from "@/content/site";
import { BookingSearch } from "@/components/BookingSearch";

export function generateStaticParams() {
  return rooms.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/rooms/[slug]">): Promise<Metadata> {
  const room = getRoom((await params).slug);
  return room ? { title: room.name, description: room.short, openGraph: { images: [room.image] } } : {};
}

export default function RoomPage({ params }: PageProps<"/rooms/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-navy" />}>
      <RoomContent params={params} />
    </Suspense>
  );
}

async function RoomContent({ params }: { params: PageProps<"/rooms/[slug]">["params"] }) {
  const room = getRoom((await params).slug);
  if (!room) notFound();
  const others = rooms.filter((r) => r.slug !== room.slug);

  return (
    <>
      <section className="bg-navy pb-16 pt-36 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <Link href="/rooms" className="text-white/70 hover:text-white">
            All rooms
          </Link>
          <h1 className="t-h1 mt-3">{room.name}</h1>
          <p className="t-lede mt-4 max-w-xl text-white/80">{room.short}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-14 px-6 py-16 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="grid gap-4">
            {room.gallery.map((src, i) => (
              <div key={src} className={`relative overflow-hidden bg-seaglass ${i === 0 ? "arch aspect-[4/3]" : "aspect-[16/9] rounded-3xl"}`}>
                <Image src={src} alt={`${room.name}, photo ${i + 1}`} fill priority={i === 0} sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
          <p className="mt-12 max-w-2xl text-lg text-ink/85">{room.description}</p>

          <dl className="mt-10 grid max-w-xl grid-cols-2 gap-y-4 border-t border-navy/15 pt-6">
            <dt className="text-stone">View</dt>
            <dd>{room.view}</dd>
            <dt className="text-stone">Beds</dt>
            <dd>{room.beds}</dd>
            <dt className="text-stone">Sleeps</dt>
            <dd>Up to {room.maxAdults} adults</dd>
            <dt className="text-stone">This room has</dt>
            <dd>{room.features.join(", ")}</dd>
          </dl>

          <h2 className="t-h3 mt-14 text-navy">Also included</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {roomAmenities.map((a) => (
              <li key={a} className="flex items-baseline gap-3">
                <span className="size-2 shrink-0 translate-y-[-2px] rounded-full bg-iris ring-[3px] ring-iris/20" aria-hidden />
                {a}
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)]">
            <p className="text-stone">From</p>
            <p className="font-display text-3xl text-navy">
              {formatPrice(room.priceFrom)} <span className="font-sans text-base text-stone">a night</span>
            </p>
            <div className="mt-6">
              <BookingSearch room={room.slug} layout="stack" />
            </div>
          </div>
        </aside>
      </div>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="t-h3 text-navy">Other rooms</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {others.map((r) => (
              <li key={r.slug}>
                <Link href={`/rooms/${r.slug}`} className="group flex items-center gap-4">
                  <span className="arch relative block h-24 w-20 shrink-0">
                    <Image src={r.image} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block font-display text-xl group-hover:text-dome">{r.name}</span>
                    <span className="text-sm text-stone">From {formatPrice(r.priceFrom)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
