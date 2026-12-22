"""Enhanced photos for the scroll intro (public/media/intro/).

Works from the untouched originals in ../ios-image (not the web copies, which are already recompressed):
  1. optional crop (a few posts frame the photo in a decorative border),
  2. a whisper of blur to melt Facebook's JPEG blocks,
  3. Lanczos resize to the size the intro shows it at (full screen: 2048px, arch frames: 1200px),
  4. unsharp mask in two passes (fine detail, then local contrast) and a touch of colour,
  5. saved at q90 with full-resolution colour (no chroma subsampling).

    python -I scripts/build-intro.py
"""
import importlib.util
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT.parent / "ios-image"
OUT = ROOT / "public" / "media" / "intro"

spec = importlib.util.spec_from_file_location("manifest", ROOT / "scripts" / "media-manifest.py")
manifest = importlib.util.module_from_spec(spec)
spec.loader.exec_module(manifest)

FULL = 2048  # full-screen beats
FRAME = 1200  # photos shown inside arches

# out name -> (photo id, long edge, crop as fractions or None)
SHOTS = {
    "arched-entrance": ("i52", FULL, None),
    "bougainvillea-lane": ("i01", FULL, None),
    "blue-stairs": ("i40", FRAME, (0.069, 0.069, 0.931, 0.86)),
    "wooden-balconies": ("i05", FRAME, (0.069, 0.069, 0.931, 0.86)),
    "terrace-bar-stools": ("i42", FRAME, (0.0, 0.0, 1.0, 0.92)),
    "avenue-suite": ("i84", FULL, None),
    "private-terrace": ("i72", FRAME, None),
    "greek-salad": ("i60", FULL, None),
    "white-wine": ("i58", FRAME, None),
    "jewellery": ("i48", FRAME, None),
    "hats-and-prints": ("i46", FRAME, None),
    "silk-prints": ("i49", FRAME, None),
    "striped-dress": ("i47", FRAME, None),
    "summer-dresses": ("i45", FRAME, None),
    "blue-hour": ("i55", FULL, None),
    "garden-at-night": ("i08", FULL, None),
}


def enhance(im: Image.Image, size: int) -> Image.Image:
    w, h = im.size
    scale = size / max(w, h)
    upscaling = scale > 1.02
    if upscaling:
        # soften 8x8 block edges before they get enlarged
        im = im.filter(ImageFilter.GaussianBlur(0.45))
    if abs(scale - 1) > 0.02:
        im = im.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
    # fine detail, sized to the enlargement, then broad local contrast
    im = im.filter(ImageFilter.UnsharpMask(radius=1.4 if upscaling else 0.9, percent=90 if upscaling else 60, threshold=2))
    im = im.filter(ImageFilter.UnsharpMask(radius=18, percent=14, threshold=0))
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Contrast(im).enhance(1.03)
    return im


# Widescreen versions of the full-screen shots, extended with Gemini (see ios-image/to-gemini/PROMPTS.md).
# ios-image/extended/<n>-<name>-{wide,tall}.{png,jpg} -> public/media/intro/<name>-{wide,tall}.webp:
# wide (16:9) is shown on computers, tall (9:16) on phones.
EXTENDED = RAW / "extended"
LONG_EDGE = 2048

OUT.mkdir(parents=True, exist_ok=True)
for f in sorted([*EXTENDED.glob("*-wide.*"), *EXTENDED.glob("*-tall.*")]) if EXTENDED.exists() else []:
    name = f.stem.split("-", 1)[1]  # drop the "1-" ordering prefix
    im = enhance(Image.open(f).convert("RGB"), LONG_EDGE)
    out = OUT / f"{name}.webp"
    im.save(out, "WEBP", quality=84, method=6)
    if name == "arched-entrance-wide":  # the share image (og:image) stays a JPEG for link previews
        im.save(OUT / f"{name}.jpg", quality=88, optimize=True, progressive=True)
    print(f"{name:26s} {im.size[0]}x{im.size[1]}  {out.stat().st_size // 1024} KB")

for name, (pid, size, crop) in SHOTS.items():
    src = RAW / manifest.PHOTOS[pid][0]
    im = Image.open(src).convert("RGB")
    if crop:
        w, h = im.size
        l, t, r, b = crop
        im = im.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
    im = enhance(im, size)
    im.save(OUT / f"{name}.webp", "WEBP", quality=84, method=6)
    print(f"{name:20s} {pid}  {im.size[0]}x{im.size[1]}  {(OUT / f'{name}.webp').stat().st_size // 1024} KB")

# small copies of the 9:16 shots, used as thumbnails in the header's home picker
# (720px wide) -> public/media/v2/<name>-window.webp
WINDOWS = ROOT / "public" / "media" / "v2"
WINDOWS.mkdir(parents=True, exist_ok=True)
for f in sorted(OUT.glob("*-tall.webp")):
    im = Image.open(f).convert("RGB")
    im = im.resize((720, round(720 * im.height / im.width)), Image.Resampling.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=0.8, percent=50, threshold=2))
    out = WINDOWS / f.name.replace("-tall", "-window")
    im.save(out, "WEBP", quality=80, method=6)
    print(f"{out.name:26s} {im.size[0]}x{im.size[1]}  {out.stat().st_size // 1024} KB")
