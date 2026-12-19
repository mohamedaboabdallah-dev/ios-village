import { NextResponse, type NextRequest } from "next/server";
import { availabilityQuery, BookingError, getBookingProvider } from "@/lib/booking";

export async function GET(req: NextRequest) {
  const parsed = availabilityQuery.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid search" }, { status: 400 });
  }
  try {
    const offers = await getBookingProvider().searchAvailability(parsed.data);
    return NextResponse.json({ offers });
  } catch (e) {
    const status = e instanceof BookingError ? e.status : 500;
    const message = e instanceof BookingError ? e.message : "Availability is unavailable right now. Call us to book.";
    return NextResponse.json({ error: message }, { status });
  }
}
