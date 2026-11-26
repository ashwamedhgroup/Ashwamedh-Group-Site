"""Resize the header logo and make WebP copies of large page images."""
from pathlib import Path
import re
from PIL import Image

root = Path(__file__).resolve().parents[1]
sources = [
    "images/products-photos/agri/Support Liquid.jpg",
    "images/products-photos/pol/denitro-pol.png",
    "images/products-photos/pol/montox.png",
    "images/products-photos/pol/toxifixser-pol.png",
    "images/products-photos/pol/toxifixer2.png",
    "images/products-photos/pol/3Ecol.png",
    "images/products-photos/pol/debact-pol.png",
    "images/products-photos/pol/metabola-powder.png",
    "images/contact-us/Kunal 05.jpg",
    "images/products-photos/vet/gutwellpro-vet.png",
    "images/products-photos/vet/metabola-vet.png",
    "images/products-photos/agri/Revolution 0.jpg",
    "images/products-photos/agri/Jumbo cell.jpg",
    "images/products-photos/vet/ayurcal-vet.png",
    "images/company-proile/page1.jpg",
    "images/products-photos/vet/ashwalive-vet.png",
    "images/company-proile/page2.jpg",
    "images/confect/sanjivanicandy.jpg",
    "images/succes-story/organicfarming21650_032615060308.jpg",
    "images/confect/mangocandy.jpg",
    "images/succes-story/potatoes.jpg",
    "images/company-proile/page3.jpg",
    "images/succes-story/agriculturaindiana48365671.jpg",
    "images/succes-story/organicfarming.jpg",
    "images/products-photos/pol/detosxer-pol1.png",
    "images/succes-story/otaheite_gooseberry.jpg",
]

logo = root / "images" / "AshwamedhGroupLogo.webp"
image = Image.open(logo)
image = image.resize((128, 128), Image.Resampling.LANCZOS)
image.save(logo, "WEBP", quality=80, method=6)
print("logo", logo.stat().st_size)

made = []
for rel in sources:
    src = root / rel
    image = Image.open(src)
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
    width, height = image.size
    if width > 1600:
        height = round(height * 1600 / width)
        width = 1600
        image = image.resize((width, height), Image.Resampling.LANCZOS)
    dest = src.with_suffix(".webp")
    image.save(dest, "WEBP", quality=80, method=6)
    made.append((rel, dest.name, width, height, dest.stat().st_size))
    print(f"{rel} -> {dest.name} {width}x{height} {dest.stat().st_size}")

text_files = [path for path in root.rglob("*") if path.suffix in {".html", ".js", ".css"} and "node_modules" not in path.parts and ".git" not in path.parts]
for rel, name, width, height, _size in made:
    old = rel
    new = str(Path(rel).with_suffix(".webp")).replace("\\", "/")
    for path in text_files:
        text = path.read_text(encoding="utf-8")
        if old not in text:
            continue
        def src_and_href(match, old=old, new=new):
            return match.group(0).replace(old, new)
        updated = re.sub(r'(?:\ssrc|\shref)="[^"]*"', src_and_href, text)
        if path.suffix == ".js":
            updated = updated.replace(old, new)
        if path.suffix == ".css":
            updated = re.sub(r'url\(([^)]*)\)', lambda match, old=old, new=new: match.group(0).replace(old, new), updated)
        if updated != text:
            path.write_text(updated, encoding="utf-8")
            print("refs", path.relative_to(root))

for rel, _name, width, height, _size in made:
    new = str(Path(rel).with_suffix(".webp")).replace("\\", "/")
    for path in root.rglob("*.html"):
        if "node_modules" in path.parts or ".git" in path.parts:
            continue
        text = path.read_text(encoding="utf-8")
        if new not in text:
            continue
        def size_tag(match, new=new, width=width, height=height):
            tag = match.group(0)
            if new not in tag:
                return tag
            tag = re.sub(r'\swidth="\d+"', f' width="{width}"', tag, count=1)
            tag = re.sub(r'\sheight="\d+"', f' height="{height}"', tag, count=1)
            return tag
        updated = re.sub(r"<img\b[^>]*>", size_tag, text)
        if updated != text:
            path.write_text(updated, encoding="utf-8")
