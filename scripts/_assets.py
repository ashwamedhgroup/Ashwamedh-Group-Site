"""Resolve local CSS, JS, image, font and favicon links from every HTML page."""
import re
from pathlib import Path
from urllib.parse import unquote, urlparse

root = Path(".").resolve()
skip = {".git"}
attr = re.compile(r"""(?:src|href)\s*=\s*["']([^"']+)["']""", re.I)
css_url = re.compile(r"""url\(\s*['"]?([^'")]+)['"]?\s*\)""", re.I)
kinds = (".css", ".js", ".mjs", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".otf")

def local(url):
    url = url.strip()
    if not url or url.startswith(("#", "mailto:", "tel:", "data:", "javascript:")):
        return None
    parsed = urlparse(url)
    if parsed.scheme in ("http", "https"):
        return None
    path = unquote(parsed.path)
    if not path:
        return None
    return path.split("?")[0]

def wanted(path):
    return Path(path).suffix.lower() in kinds

missing = []
checked = set()
htmls = [p for p in root.rglob("*.html") if not any(part in skip for part in p.parts)]

def check(base: Path, url: str, source: str):
    rel = local(url)
    if not rel or not wanted(rel):
        return
    target = (base / rel).resolve()
    key = (str(target), source)
    if key in checked:
        return
    checked.add(key)
    if not target.exists():
        missing.append(f"{source} -> {rel}")

for html in htmls:
    text = html.read_text(encoding="utf-8", errors="ignore")
    folder = html.parent
    rel_html = html.relative_to(root).as_posix()
    for url in attr.findall(text):
        check(folder, url, rel_html)
        path = local(url)
        if path and path.endswith(".css"):
            css_file = (folder / path).resolve()
            if css_file.exists():
                css = css_file.read_text(encoding="utf-8", errors="ignore")
                for inner in css_url.findall(css):
                    check(css_file.parent, inner, css_file.relative_to(root).as_posix())

print(f"html {len(htmls)}  refs {len(checked)}  missing {len(missing)}")
for row in missing:
    print(row)
