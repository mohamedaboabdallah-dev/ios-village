import chapters from "./intro-chapters.json";
import type { Film } from "@/components/intro/IntroFilm";

// What the home page opens with.
//  - "film":  the IOS eye opens onto the storytelling film (real photos + reels), scrubbed by scroll.
//             Re-render it with `python scripts/render-intro.py <ffmpeg>` after changing the shot list.
//  - "scene": the illustrated Cycladic village (no media needed).
export const intro: { mode: "film" | "scene"; film: Film } = {
  mode: "film",
  film: {
    landscape: { src: "/videos/intro-landscape.mp4", poster: "/videos/intro-landscape-poster.jpg" },
    portrait: { src: "/videos/intro-portrait.mp4", poster: "/videos/intro-portrait-poster.jpg" },
    duration: chapters.duration,
    chapters: chapters.chapters,
  },
};
