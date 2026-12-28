"""Regenerate the responsive derivatives of the released Atlas screenshots.

Requires Pillow, but is not part of the website build. The generated images
and their provenance are committed with the original example catalogue.
"""
from pathlib import Path
import json
from PIL import Image

ASSETS = Path(__file__).resolve().parents[1] / "public" / "assets"
SIZES = (360, 720)

def origin(image: Image.Image, source: Path) -> str:
    image.load()
    provenance = image.info.get("impeccable:prompt")
    if not provenance:
        comment = image.info.get("comment", b"")
        if isinstance(comment, bytes):
            comment = comment.decode("utf-8", "replace")
        provenance = comment.removeprefix("impeccable:prompt\x00")
    if not provenance:
        raise ValueError(f"Missing provenance: {source.name}")
    return provenance

def main() -> None:
    output = ASSETS / "thumbnails"
    output.mkdir(exist_ok=True)
    for source in sorted((ASSETS / "examples").iterdir()):
        if source.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
            continue
        with Image.open(source) as image:
            provenance = origin(image, source)
            for width in SIZES:
                if image.width < width:
                    raise ValueError(f"{source.name} is smaller than {width}px")
                height = round(image.height * width / image.width)
                target = output / f"{source.stem}-{width}.webp"
                resized = image.resize((width, height), Image.Resampling.LANCZOS)
                resized.save(target, quality=85 if width == 720 else 83, method=6,
                             icc_profile=image.info.get("icc_profile"))
                # The provenance inspector uses a sidecar for WebP.
                metadata = {
                    "prompt": f"{provenance} Resized without cropping to {width} × {height} for responsive public-site previews. The original is available for inspection."
                }
                target.with_suffix(".webp.json").write_text(
                    json.dumps(metadata, ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8",
                )

if __name__ == "__main__":
    main()
