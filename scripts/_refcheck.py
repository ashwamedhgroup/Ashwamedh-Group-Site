"""Find references to the seven cleanup paths. Skip the files being deleted."""
from pathlib import Path

root = Path(".").resolve()
skip_dirs = {".git", "node_modules"}
needles = [
    "vendor/",
    "assets/",
    "lib/",
    "css/plant-health.css",
    "css/company-profile.css",
    "js/company-profile.js",
    "js/main.js",
]
text_ext = {
    ".html", ".css", ".js", ".mjs", ".json", ".md", ".txt", ".xml",
    ".htaccess", ".toml", ".yml", ".yaml", ".svg", ".webmanifest",
}
special_names = {
    ".htaccess", "netlify.toml", "vercel.json", "_redirects",
    "robots.txt", "sitemap.xml", "manifest.json", "site.webmanifest",
    "readme.md", "readme.txt",
}

def is_self(path: Path, needle: str) -> bool:
    rel = path.relative_to(root).as_posix()
    if needle == "vendor/" and (rel == "vendor" or rel.startswith("vendor/")):
        return True
    if needle == "assets/" and (rel == "assets" or rel.startswith("assets/")):
        return True
    if needle == "lib/" and (rel == "lib" or rel.startswith("lib/")):
        return True
    if needle in ("css/plant-health.css", "css/company-profile.css", "js/company-profile.js", "js/main.js"):
        return rel == needle
    return False

hits = {needle: [] for needle in needles}
url_hits = []
scanned = 0
for path in root.rglob("*"):
    if not path.is_file():
        continue
    if any(part in skip_dirs for part in path.parts):
        continue
    name = path.name.lower()
    if path.suffix.lower() not in text_ext and name not in special_names and path.suffix != "":
        # still scan extensionless files that look like config
        if name not in special_names:
            continue
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        continue
    scanned += 1
    rel = path.relative_to(root).as_posix()
    for needle in needles:
        if needle in text and not is_self(path, needle):
            # keep a short line sample
            for i, line in enumerate(text.splitlines(), 1):
                if needle in line:
                    hits[needle].append(f"{rel}:{i}: {line.strip()[:180]}")
                    break
    if rel in ("css/style.css", "css/product-detail.css"):
        for i, line in enumerate(text.splitlines(), 1):
            if "url(" in line.lower():
                url_hits.append(f"{rel}:{i}: {line.strip()[:220]}")

print(f"scanned {scanned} text files")
for needle, found in hits.items():
    print(f"\n== {needle} ({len(found)} files) ==")
    for row in found[:40]:
        print(row)
    if len(found) > 40:
        print(f"... {len(found) - 40} more")
print(f"\n== url() in style.css and product-detail.css ({len(url_hits)}) ==")
for row in url_hits:
    print(row)
