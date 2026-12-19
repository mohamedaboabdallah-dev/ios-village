"""Render the storytelling intro film from the IOS Village photos and reels.

usage: python scripts/render-intro.py <ffmpeg> [landscape|portrait|both] [--preview]
Run from web/. Writes public/videos/intro-{landscape,portrait}.mp4 + posters, and
src/content/intro-chapters.json (chapter timings, shared by both cuts).

Story: arrive -> welcome -> the lanes -> your room -> pool days -> food -> shops -> nights -> finale.
Landscape cut lays the vertical reels out as panels (duo / triptych); portrait cut is full-bleed.
No text is burned in: captions are rendered by the site over the video so they stay crisp and editable.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

FF = sys.argv[1]
WHICH = sys.argv[2] if len(sys.argv) > 2 else "both"
PREVIEW = "--preview" in sys.argv
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.abspath(os.path.join(ROOT, "..", "ios-image"))
sys.path.insert(0, os.path.dirname(__file__))
from importlib import import_module

M = import_module("media-manifest")

FPS = 24
FADE = 0.35  # seconds of crossfade into each new shot
GUTTER = 10
GUTTER_RGB = (243, 246, 247)  # lime-wash
BG = (16, 22, 69)  # ink

def P(pid):
    return ("photo", os.path.join(SRC, M.PHOTOS[pid][0]))

def V(vid, start, hold=None):
    """A reel from `start` seconds; `hold` freezes on the frame at start+hold (for clips that cut away)."""
    return ("video", os.path.join(SRC, "videos", M.VIDEOS[vid][0]), start, {"hold": hold} if hold else {})

# Each source: P(id) or V(id, start_seconds). Optional crop box (x0,y0,x1,y1 in 0..1) as a dict.
# Chapters: same duration in both cuts; each cut fills it with its own shots.
CHAPTERS = [
    {"key": "arrive", "dur": 4.0, "caption": "Kilo 129 on the North Coast road",
     "landscape": [("duo", [V("v17", 3.0, hold=1.3), V("v17", 10.6)], 4.0)],
     "portrait": [("full", [V("v17", 3.2)], 1.6), ("full", [V("v17", 11.0)], 2.4)]},
    {"key": "welcome", "dur": 4.0, "caption": "Turn off the highway into a Greek village",
     "landscape": [("full", [P("i68")], 4.0)],
     "portrait": [("full", [P("i68")], 4.0)]},
    {"key": "lanes", "dur": 4.0, "caption": "Whitewashed lanes, blue doors and bougainvillea",
     "landscape": [("tri", [P("i01"), P("i40"), P("i05")], 4.0)],
     "portrait": [("full", [P("i40")], 2.0), ("full", [P("i01")], 2.0)]},
    {"key": "rooms", "dur": 4.0, "caption": "Rooms, suites and apartments made for slow mornings",
     "landscape": [("tri", [P("i81"), P("i84"), P("i67")], 4.0)],
     "portrait": [("full", [P("i84")], 2.0), ("full", [P("i67")], 2.0)]},
    {"key": "pool", "dur": 3.0, "caption": "Long, lazy days by the pool",
     "landscape": [("duo", [V("v05", 0.2), (*P("i16"), {"crop": (0.0, 0.2, 1.0, 0.66)})], 3.0)],
     "portrait": [("full", [V("v05", 0.2)], 3.0)]},
    {"key": "food", "dur": 4.5, "caption": "Greek, Korean, wood-fired: dinner is a short walk away",
     "landscape": [("tri", [V("v08", 6.0), V("v04", 3.0), V("v14", 7.0)], 4.5)],
     "portrait": [("full", [V("v08", 6.2)], 1.5), ("full", [V("v04", 3.0)], 1.5), ("full", [V("v14", 7.2)], 1.5)]},
    {"key": "shops", "dur": 3.0, "caption": "Boutiques and little finds along the lanes",
     "landscape": [("duo", [V("v07", 6.0), P("i48")], 3.0)],
     "portrait": [("full", [V("v07", 6.0)], 3.0)]},
    {"key": "nights", "dur": 4.5, "caption": "Then the lights come on, and the music starts",
     "landscape": [("tri", [V("v12", 1.2), P("i22"), V("v12", 13.2)], 4.5)],
     "portrait": [("full", [P("i22")], 1.5), ("full", [V("v12", 1.2)], 1.5), ("full", [V("v12", 13.2)], 1.5)]},
    {"key": "finale", "dur": 2.5, "caption": "Stay in the village",
     "landscape": [("single", [V("v09", 0.0, hold=1.3)], 2.5)],
     "portrait": [("full", [V("v09", 0.0, hold=1.3)], 2.5)]},
]

# ---------------------------------------------------------------- sources

class VideoSource:
    """Decodes [start, start+dur] at FPS as RGB frames; holds the last frame if the clip runs out."""
    def __init__(self, path, start, dur, hold=None):
        self.hold = round(hold * FPS) if hold else None
        probe = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
        size = probe.split(" Video: ")[1].split(",")
        wh = next(s for s in size if "x" in s and s.strip()[0].isdigit()).strip().split(" ")[0]
        self.w, self.h = map(int, wh.split("x"))
        cmd = [FF, "-v", "error", "-ss", str(start), "-t", str(dur + 0.5), "-i", path, "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
        raw = subprocess.run(cmd, capture_output=True, check=True).stdout
        n = len(raw) // (self.w * self.h * 3)
        self.frames = [Image.frombuffer("RGB", (self.w, self.h), raw[i * self.w * self.h * 3:(i + 1) * self.w * self.h * 3]) for i in range(n)]

    def frame(self, i, t):
        if self.hold is not None:
            i = min(i, self.hold)
        return self.frames[min(i, len(self.frames) - 1)]


class PhotoSource:
    def __init__(self, path, crop=None):
        im = Image.open(path).convert("RGB")
        if crop:
            x0, y0, x1, y1 = crop
            im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
        self.im = im

    def frame(self, i, t):
        return self.im


def make_source(spec, dur):
    if spec[0] == "photo":
        opts = spec[2] if len(spec) > 2 else {}
        return PhotoSource(spec[1], opts.get("crop")), True
    return VideoSource(spec[1], spec[2], dur, (spec[3] if len(spec) > 3 else {}).get("hold")), False


def cover(im, w, h, zoom=1.0, pan=(0.5, 0.5)):
    """Scale `im` to cover w x h (times zoom) and crop around pan."""
    s = max(w / im.width, h / im.height) * zoom
    nw, nh = max(w, round(im.width * s)), max(h, round(im.height * s))
    r = im.resize((nw, nh), Image.LANCZOS if s < 1 else Image.BICUBIC)
    x = round((nw - w) * pan[0])
    y = round((nh - h) * pan[1])
    return r.crop((x, y, x + w, y + h))


def ease(t):
    return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- layouts

def panel_boxes(layout, W, H):
    if layout in ("full",):
        return [(0, 0, W, H)]
    if layout == "single":
        pw = round(H * 9 / 16)
        return [((W - pw) // 2, 0, (W + pw) // 2, H)]
    n = 2 if layout == "duo" else 3
    pw = (W - GUTTER * (n - 1)) // n
    return [(k * (pw + GUTTER), 0, k * (pw + GUTTER) + pw, H) for k in range(n)]


def render_shot(layout, specs, dur, W, H):
    frames_n = round(dur * FPS)
    sources = [make_source(s, dur) for s in specs]
    boxes = panel_boxes(layout, W, H)
    for f in range(frames_n):
        t = f / max(1, frames_n - 1)
        canvas = Image.new("RGB", (W, H), GUTTER_RGB if layout in ("duo", "tri") else BG)
        if layout == "single":  # blurred fill behind a centred vertical clip
            src = sources[0][0].frame(f, t)
            canvas.paste(cover(src, W // 8, H // 8).filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BICUBIC).point(lambda v: int(v * 0.55)))
        for k, ((src, is_photo), box) in enumerate(zip(sources, boxes)):
            bw, bh = box[2] - box[0], box[3] - box[1]
            img = src.frame(f, t)
            if is_photo:
                # slow push-in; alternate panels drift opposite ways, staggered
                tt = ease(min(1, max(0, t * 1.0)))
                zoom = 1.02 + 0.09 * tt
                pan = (0.5 + (0.06 if k % 2 else -0.06) * (tt - 0.5), 0.5)
                tile = cover(img, bw, bh, zoom, pan)
            else:
                zoom = 1.0 + (0.06 * t if layout in ("single", "full") else 0.02)
                tile = cover(img, bw, bh, zoom)
            # stagger panel entrances in multi-panel layouts
            if layout in ("duo", "tri") and k > 0:
                delay = 0.12 * k
                a = min(1, max(0, (f / FPS - delay) / 0.3))
                if a < 1:
                    under = canvas.crop(box)
                    tile = Image.blend(under, tile, ease(a))
            canvas.paste(tile, box[:2])
        yield canvas


def render(orientation):
    W, H = (1280, 720) if orientation == "landscape" else (720, 1280)
    if PREVIEW:
        W, H = W // 2, H // 2
    out = os.path.join(ROOT, "public", "videos", f"intro-{orientation}.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    enc = subprocess.Popen(
        [FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-vf", "hqdn3d=2:2:6:6",  # light denoise: the reels are grainy, grain costs bitrate
         "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-tune", "film",
         # short GOP + no B-frames so the browser can seek (scrub) smoothly
         "-g", "10", "-keyint_min", "10", "-bf", "0", "-sc_threshold", "0",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out],
        stdin=subprocess.PIPE)
    prev_last = None
    total = 0
    fade_n = round(FADE * FPS)
    for ch in CHAPTERS:
        shots = ch[orientation]
        assert abs(sum(s[2] for s in shots) - ch["dur"]) < 1e-6, ch["key"]
        for layout, specs, dur in shots:
            last = None
            for i, fr in enumerate(render_shot(layout, specs, dur, W, H)):
                if prev_last is not None and i < fade_n:
                    fr = Image.blend(prev_last, fr, ease((i + 1) / fade_n))
                enc.stdin.write(fr.tobytes())
                last = fr
                total += 1
            prev_last = last
        print(f"  {orientation}: {ch['key']} done", flush=True)
    enc.stdin.close()
    enc.wait()
    # posters: first and last frame
    subprocess.run([FF, "-v", "error", "-y", "-i", out, "-frames:v", "1", "-q:v", "3", out.replace(".mp4", "-poster.jpg")], check=True)
    print(f"{orientation}: {total} frames, {total / FPS:.1f}s, {os.path.getsize(out) / 1e6:.1f} MB")


if __name__ == "__main__":
    for o in (["landscape", "portrait"] if WHICH == "both" else [WHICH]):
        render(o)
    t = 0.0
    chapters = []
    for ch in CHAPTERS:
        chapters.append({"key": ch["key"], "start": round(t, 2), "end": round(t + ch["dur"], 2), "caption": ch["caption"]})
        t += ch["dur"]
    json.dump({"duration": round(t, 2), "chapters": chapters}, open(os.path.join(ROOT, "src", "content", "intro-chapters.json"), "w"), indent=1)
