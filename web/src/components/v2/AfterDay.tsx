import { BookingSearch } from "@/components/BookingSearch";
import { homeV2 } from "@/content/homeV2";
import { TiltRooms } from "./TiltRooms";

/** After the day ends: book one like it, and pick the room you'll wake up in. */
export function AfterDay() {
  const { title, lede, roomsTitle } = homeV2.after;
  return (
    <>
      <section id="book" className="bg-ink px-4 pb-24 pt-6 sm:px-6 sm:pb-28">
        <div className="mx-auto max-w-4xl rounded-[32px] bg-white p-6 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] sm:p-10">
          <h2 className="t-h1 text-navy">{title}</h2>
          <p className="mt-3 max-w-md text-lg text-stone">{lede}</p>
          <div className="mt-8">
            <BookingSearch />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <h2 className="t-h2 text-navy">{roomsTitle}</h2>
        <div className="mt-10">
          <TiltRooms />
        </div>
      </section>
    </>
  );
}
