"""Convert every JPEG and PNG under public/media and public/images to WebP, in place.

    python scripts/to-webp.py

Photos become lossy WebP (about a third smaller than the JPEGs at the same look); images with
transparency keep it. The originals are deleted once their WebP is written, except the files in
KEEP: the share image stays a JPEG because some link previews cannot read WebP.
build-media.py and build-intro.py now write WebP themselves, so this is only needed once.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public"
KEEP = {ROOT / "media" / "intro" / "arched-entrance-wide.jpg"}  # og:image in index.html

before = after = 0
for f in sorted([*ROOT.glob("media/**/*"), *ROOT.glob("images/**/*")]):
    if f.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
        continue
    out = f.with_suffix(".webp")
    im = Image.open(f)
    alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info
    im = im.convert("RGBA" if alpha else "RGB")
    # the big full-screen shots carry the most detail; everything else can go a little lower
    quality = 84 if alpha else (82 if max(im.size) >= 1600 else 80)
    im.save(out, "WEBP", quality=quality, method=6)
    before += f.stat().st_size
    after += out.stat().st_size
    if f not in KEEP:
        f.unlink()

print(f"{before / 1e6:.1f} MB of JPEG/PNG -> {after / 1e6:.1f} MB of WebP")
