import { useSearchParams } from "react-router";
import { BookingFlow } from "@/components/BookingFlow";
import { usePageMeta } from "@/lib/meta";

function Flow() {
  const [sp] = useSearchParams();
  const str = (k: string) => sp.get(k) ?? undefined;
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

export default function BookingPage() {
  usePageMeta("Book a stay", "Check availability and request a room at IOS Village & Hotel.");
  return (
    <div className="min-h-svh bg-limewash pb-24 pt-32">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="t-h1 text-navy">Book a stay</h1>
        <Flow />
      </div>
    </div>
  );
}
