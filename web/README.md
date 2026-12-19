# IOS Village & Hotel — website

Next.js 16 (App Router, Cache Components) · Tailwind 4 · Motion · Lenis smooth scroll · Zod.
Rebuild of https://iosvillage.com/hotel-v2/.

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things live

| What | File |
| --- | --- |
| All copy, rooms, prices, venues, contact details | `src/content/site.ts` |
| Intro mode (illustrated scene vs. scroll video) | `src/content/intro.ts` |
| Scroll intro (eye → Cycladic village) | `src/components/intro/ScrollIntro.tsx`, `Village.tsx` |
| Scroll-scrubbed video intro | `src/components/intro/ScrollVideo.tsx` |
| Booking flow UI | `src/components/BookingFlow.tsx` → `/booking` |
| Booking backend (pluggable) | `src/lib/booking/*`, `src/app/api/{availability,reservations}` |
| Contact form backend | `src/app/api/contact`, `src/lib/notify.ts` |
| Design tokens (colours, type, arch shape) | `src/app/globals.css` |

## Media pipeline

Raw photos and videos live in `../ios-image/` (git-ignored). Two scripts turn them into web assets:

```bash
# 1. Resize photos and re-encode reels into public/media, and regenerate src/content/media.generated.ts
python -I scripts/build-media.py <path-to-ffmpeg>

# 2. Render the storytelling intro film (landscape and portrait) and src/content/intro-chapters.json
python -I scripts/render-intro.py <path-to-ffmpeg> both          # add --preview for a quick low-res pass
```

- To add or recaption a file, edit `scripts/media-manifest.py` (id, source path, category, slug, alt text), then rerun step 1.
- The film is cut shot by shot in `render-intro.py`. Each chapter there has the caption the site shows while you scroll through it.
- The film is encoded with a short keyframe interval so scroll-scrubbing stays smooth. Keep `-g 10 -bf 0` if you re-encode it by hand.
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

## Switching the intro to an AI video

1. Generate the clip (prompts below), then encode it so every frame is a keyframe; scrubbing needs that:
   ```bash
   ffmpeg -i raw.mp4 -an -vf "scale=1920:-2" -c:v libx264 -preset slow -crf 22 -g 1 -pix_fmt yuv420p -movflags +faststart public/videos/intro-1080.mp4
   ffmpeg -i raw-portrait.mp4 -an -vf "scale=720:-2" -c:v libx264 -crf 24 -g 1 -pix_fmt yuv420p -movflags +faststart public/videos/intro-720-portrait.mp4
   ffmpeg -i public/videos/intro-1080.mp4 -frames:v 1 public/videos/intro-poster.jpg
   ```
2. In `src/content/intro.ts` set `mode: "video"`.

Keep clips around 6–10 s, one continuous camera move, no cuts. Scroll maps the whole clip onto the intro.

## Asset plan

Current real photos: 4 room photos (around 700px) from the old site, and 2 Nikita's photos (640px) from
Instagram @iosvillage. The site has **no exterior, pool, lane or beach photography**. That gap matters most.

### Edit with Nano Banana (Gemini image editing), using the real photos as input

| Source | Prompt |
| --- | --- |
| `public/images/rooms/*.jpg` | "Upscale and professionally retouch this hotel room photo: correct white balance to clean daylight, lift shadows, straighten verticals, remove clutter and cables, keep every piece of furniture and the room layout exactly as is. Photorealistic, editorial hotel photography." |
| `public/images/village/nikitas-*.jpg` | "Upscale to 2400px and clean up this bar photo: reduce noise, warm evening light, keep the IOS lettering and all real details unchanged. Remove the small logo watermark in the corner." |
| Any phone photo of the lanes | "Turn this into a golden-hour editorial shot: soft warm sunlight on whitewashed walls, deep blue sky, crisp shadows; keep architecture identical." |

Keep edits faithful to the real property. Guests will compare the photos with the place they arrive at.

### AI video for the intro (Veo / Kling / Runway, image-to-video from a real exterior photo when available)

> Slow cinematic drone push-in at sunrise over a small whitewashed Greek-style village on Egypt's Mediterranean
> coast: white cube houses with blue doors and shutters, blue domes, bougainvillea, narrow lanes, turquoise sea
> and pale sand beyond. Camera glides forward and slightly down between two houses toward the sea, soft golden
> light, gentle haze, no people, no text, 16:9, smooth single continuous shot, 8 seconds.

Portrait variant: same prompt, "9:16, camera rising vertically from a blue door up to reveal the sea."

## Content to confirm before launch

- Prices (from the 2020 site), room counts (`inventory` in `site.ts`, used for availability).
- Testimonials are paraphrased from the old site. Replace them with exact or new consented reviews.
- Current tenant list (Instagram flyers also mention Sand Bar, Papou, The Greek, Chez Richard, Paula, Gourmet).
- Official Facebook URL (the old site links to the P & S Enterprise page).
- The old WordPress site has an injected spam link ("istanbul escort") on every page. Clean or retire that install.
