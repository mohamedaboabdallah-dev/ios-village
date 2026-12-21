// Vercel Function (web handler). In development the Vite dev server runs it (see vite.config.mts).
import { availabilityQuery, BookingError, getBookingProvider } from "../src/lib/booking";

export async function GET(req: Request) {
  const parsed = availabilityQuery.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid search" }, { status: 400 });
  }
  try {
    const offers = await getBookingProvider().searchAvailability(parsed.data);
    return Response.json({ offers });
  } catch (e) {
    const status = e instanceof BookingError ? e.status : 500;
    const message = e instanceof BookingError ? e.message : "Availability is unavailable right now. Call us to book.";
    return Response.json({ error: message }, { status });
  }
}
