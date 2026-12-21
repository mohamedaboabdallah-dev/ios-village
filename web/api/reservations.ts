// Vercel Function (web handler). In development the Vite dev server runs it (see vite.config.mts).
import { BookingError, getBookingProvider, reservationInput } from "../src/lib/booking";
import { notify } from "../src/lib/notify";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = reservationInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  try {
    const reservation = await getBookingProvider().createReservation(parsed.data);
    await notify("reservation", reservation);
    return Response.json({ reservation }, { status: 201 });
  } catch (e) {
    const status = e instanceof BookingError ? e.status : 500;
    const message = e instanceof BookingError ? e.message : "We couldn't place the reservation. Call us and we'll book it for you.";
    return Response.json({ error: message }, { status });
  }
}
