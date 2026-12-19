import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/BookingFlow";

export const metadata: Metadata = { title: "Book a stay", description: "Check availability and request a room at IOS Village & Hotel." };

async function Flow({ searchParams }: { searchParams: PageProps<"/booking">["searchParams"] }) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return (
    <BookingFlow
      initial={{
        checkIn: str("checkIn"),
        checkOut: str("checkOut"),
        adults: str("adults") ? Number(str("adults")) : undefined,
        room: str("room"),
      }}
    />
  );
}

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <div className="min-h-svh bg-limewash pb-24 pt-32">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="t-h1 text-navy">Book a stay</h1>
        <Suspense fallback={<div className="mt-10 h-48 animate-pulse rounded-[28px] bg-white" />}>
          <Flow searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
