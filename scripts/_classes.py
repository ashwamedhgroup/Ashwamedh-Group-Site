import re
from pathlib import Path

flat = set()
ids = set()
for path in Path("products").glob("*.html"):
    text = path.read_text(encoding="utf-8", errors="ignore")
    for group in re.findall(r'class="([^"]+)"', text):
        flat.update(group.split())
    ids.update(re.findall(r'id="([^"]+)"', text))

need = [
    "back-to-top", "spinner", "csnav", "btn-play", "modal-video", "testimonial",
    "testimonial-item", "testimonial-carousel", "primary-button", "store-item",
    "page-header", "product", "product-carousel", "team", "team-section", "border-ex",
    "google-map-responsive", "section-title", "footer", "copyright", "videostyle",
    "modal-description", "modal-description1", "modal-description2", "navbar",
    "navbar-brand", "nav-link", "nav-item", "dropdown-toggle", "btn", "btn-primary",
    "sticky-top", "img-style", "c-img", "fw-medium", "modal",
]
print("products", len(list(Path("products").glob("*.html"))))
for name in need:
    print(("USED  " if name in flat or name in ids else "absent"), name)
