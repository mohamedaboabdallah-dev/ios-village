# IOS Village & Hotel — website

React 19 + Vite · React Router · Tailwind CSS 4 · Motion · Lenis smooth scroll · Zod.
The booking and contact API runs as Vercel Functions (`api/`).
Rebuild of https://iosvillage.com/hotel-v2/.

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:5173 (the API in api/ runs inside the dev server too)
npm run build      # type-check + production build into dist/
npm run lint
```

## Where things live

| What | File |
| --- | --- |
| Pages and routes | `src/App.tsx` (router), `src/pages/*` |
| All copy, rooms, prices, venues, contact details | `src/content/site.ts` |
| Intro shots and captions | `src/content/intro.ts` |
| Scroll intro (eye, then the photo story) | `src/components/intro/ScrollIntro.tsx`, `IntroStory.tsx` |
| Stories (Instagram-style highlights) | `src/content/stories.ts`, `src/components/stories/*` |
| Gallery | `src/components/Gallery.tsx` → `/gallery` |
| Booking flow UI | `src/components/BookingFlow.tsx` → `/booking` |
| Booking backend (pluggable) | `src/lib/booking/*`, `api/availability.ts`, `api/reservations.ts` |
| Contact form backend | `api/contact.ts`, `src/lib/notify.ts` |
| Design tokens (colours, type, arch shape) | `src/globals.css` (Tailwind `@theme`) |
| Page titles, link-preview tags | `src/lib/meta.ts`, `index.html` |

`api/*.ts` export web-standard handlers (`export async function POST(req: Request): Promise<Response>`).
Vercel deploys each file as a function, and `vite.config.mts` runs the same files during `npm run dev`.
Code under `api/` and `src/lib/booking` must use relative imports, not `@/`, so the functions can be bundled on their own.

## Media pipeline

Raw photos and videos live in `../ios-image/` (git-ignored). Two scripts turn them into web assets:

```bash
# 1. Resize photos and re-encode reels into public/media, and regenerate src/content/media.generated.ts
python -I scripts/build-media.py <path-to-ffmpeg>

# 2. Sharpened, full-size copies of the intro photos, from the originals, into public/media/intro
python -I scripts/build-intro.py
```

- To add or recaption a file, edit `scripts/media-manifest.py` (id, source path, category, slug, alt text), then rerun step 1.
- The pages use the media like this:
  - Stories (`src/content/stories.ts`) pick photos and reels by id.
  - `/gallery` shows everything, by category.
  - The home page uses a selection.

## Stories

Instagram-style story bubbles ride along the intro (both the illustrated and the video intro). Edit them in
`src/content/stories.ts`. Each bubble is a group of items, and an item can be:

- `image`: `fit: "contain"` for logos, otherwise a full-bleed photo
- `video`: any MP4 in `/public/videos` (good place for short AI clips; progress follows the video)
- `text`: a coloured card with a title and body

Any item can have a `cta` button (internal link, or `external: true`). Watched groups lose their coloured ring,
and this is remembered per browser. Viewer controls: tap the right or left side to move, press and hold to
pause, swipe sideways to change group, swipe down or press Esc to close, and use the arrow keys or Space.

## Reservations — connecting a real system

The UI only talks to `/api/availability` and `/api/reservations`. Behind them sits a `BookingProvider`
(`src/lib/booking/types.ts`) chosen by `BOOKING_PROVIDER`:

- `local` (default): prices and room counts from `site.ts`; requests saved to `data/reservations.json` as
  **pending**, which staff then confirm. Fine for a demo or a single server; it won't persist on serverless hosting.
- `http`: forwards to an external API at `BOOKING_API_URL` (PMS, channel manager, or a small endpoint on the
  old WordPress site). Adjust the mapping in `src/lib/booking/http.ts` to the real API.
- Any other system (Cloudbeds, Mews, HotelRunner, a database...): add a class that implements `BookingProvider`
  and register it in `src/lib/booking/index.ts`.

Set `NOTIFY_WEBHOOK_URL` to forward every reservation request and contact message (Zapier/Make/n8n/Slack/email).

## The scroll intro

The IOS eye opens onto a photo story: stills only, no video, laid out and moved by scroll in
`src/components/intro/IntroStory.tsx`:

1. Through the arched front door.
2. The lanes open inside an arch.
3. Three handmade arches rise.
4. Blue shutters swing open on a room.
5. Dinner opens like a plate.
6. The boutiques slide past.
7. Dusk turns to night, ending on "Check availability".

Which photo and caption each beat uses is set in `src/content/intro.ts`. To swap a photo, add it to `SHOTS` in `scripts/build-intro.py`, rerun it, and point the beat at the new file.
Full-screen beats want photos of at least 1600px. Smaller ones look better in the arch frames.
`mode: "scene"` switches back to the illustrated village.

## Photos

The site uses the hotel's own 84 photos and 18 reels (see "Media pipeline"). For the intro, the six
full-screen shots were extended with Gemini (Nano Banana) to 16:9 for computers and 9:16 for phones, so
nothing is cropped. The prompts are in `ios-image/to-gemini/PROMPTS.md`, which is kept locally and not in git.

Gaps worth shooting or editing next:
- A clean pool photo with no text on it. The pool has no full-screen scene in the intro for that reason.
- Exteriors and lanes at 2000px or larger. Most of the supplied photos are 960–1080px Instagram exports.

Keep AI edits faithful to the real property: guests compare the photos with the place they arrive at.

## Deploying on Vercel

- **Root Directory: `web`** (Project → Settings → Build and Deployment). The repo root also holds the
  git-ignored raw media, so Vercel must build from `web/`. Framework preset: Vite (set in `vercel.json`); the defaults are fine.
  `vercel.json` also sends every non-API path to `index.html`, so deep links like `/rooms/zeus-suite` work.
- Environment variables (Project → Settings → Environment Variables):
  - `NOTIFY_WEBHOOK_URL`: **set this before taking real bookings.** Vercel has no lasting disk, so reservation
    requests and contact messages are only kept by forwarding them here. Without it they only appear in the
    function logs.
  - `VITE_SITE_URL=https://iosvillage.com`, once the domain points at Vercel. Until then, link
    previews use the Vercel production URL automatically.
  - `BOOKING_PROVIDER` / `BOOKING_API_URL` / `BOOKING_API_KEY`, when the real reservation system is connected.

## Content to confirm before launch

- Prices (from the 2020 site), room counts (`inventory` in `site.ts`, used for availability).
- Testimonials are paraphrased from the old site. Replace them with exact or new consented reviews.
- Current tenant list (Instagram flyers also mention Sand Bar, Papou, The Greek, Chez Richard, Paula, Gourmet).
- Official Facebook URL (the old site links to the P & S Enterprise page).
- The old WordPress site has an injected spam link ("istanbul escort") on every page. Clean or retire that install.
