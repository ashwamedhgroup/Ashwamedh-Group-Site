"""Pull human and animal catalogue copy into data files.

Compares the structured data with the visible text of the current HTML
and writes js/data/*.js plus docs/catalogue-baseline.json.
"""

import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = {"tag": "root", "attrs": {}, "children": []}
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        el = {"tag": tag, "attrs": dict(attrs), "children": []}
        self.stack[-1]["children"].append(el)
        if tag not in VOID:
            self.stack.append(el)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1]["children"].append({"tag": tag, "attrs": dict(attrs), "children": []})

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i]["tag"] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        if data:
            self.stack[-1]["children"].append(data)


def classes(node):
    return (node["attrs"].get("class") or "").split()


def has_class(node, name):
    return isinstance(node, dict) and name in classes(node)


def elements(node):
    return [child for child in node["children"] if isinstance(child, dict)]


def text(node):
    if isinstance(node, str):
        return node
    if node["tag"] in ("script", "style"):
        return ""
    return "".join(text(child) for child in node["children"])


def norm(value):
    return " ".join(value.split())


def find_all(node, pred, found=None):
    found = [] if found is None else found
    if isinstance(node, dict):
        if pred(node):
            found.append(node)
        for child in elements(node):
            find_all(child, pred, found)
    return found


def first(node, pred):
    hits = find_all(node, pred)
    return hits[0] if hits else None


def direct(node, pred):
    return [child for child in elements(node) if pred(child)]


def tables_of(node):
    tables = []
    for table in find_all(node, lambda el: el["tag"] == "table"):
        caption = ""
        rows = []
        for tr in find_all(table, lambda el: el["tag"] == "tr"):
            cells = [norm(text(cell)) for cell in elements(tr) if cell["tag"] in ("td", "th")]
            cells = [cell for cell in cells if cell]
            if not cells:
                continue
            headings = [cell for cell in elements(tr) if cell["tag"] == "th"]
            if headings and not rows and len(cells) == 1:
                caption = cells[0]
            else:
                rows.append(cells)
        tables.append({"caption": caption, "rows": rows})
    return tables


def sections_of(body):
    sections = []
    if not body:
        return sections
    for row in direct(body, lambda el: "row" in classes(el)):
        label_el = first(row, lambda el: has_class(el, "modal-description2"))
        label = norm(text(label_el)) if label_el else ""
        content = first(row, lambda el: "col-9" in classes(el) or "col-12" in classes(el) and not label)
        if label:
            content = first(row, lambda el: "col-9" in classes(el)) or row
        else:
            content = row
        tables = tables_of(content)
        items = [norm(text(li)) for li in find_all(content, lambda el: el["tag"] == "li")]
        items = [item for item in items if item]
        if tables:
            sections.append({"type": "tables", "label": label, "tables": tables})
        elif items:
            sections.append({"type": "list", "label": label, "items": items})
        else:
            copy = norm(text(content))
            if label and copy.startswith(label):
                copy = copy[len(label):].strip()
            if copy or label:
                sections.append({"type": "text", "label": label, "text": copy})
    return sections


def product_parts(card, modal):
    heading = first(card, lambda el: el["tag"] == "h4")
    blurb_el = first(card, lambda el: el["tag"] == "p")
    image = first(card, lambda el: el["tag"] == "img")
    title_el = first(modal, lambda el: el["tag"] == "h5") if modal else None
    body = first(modal, lambda el: has_class(el, "modal-body")) if modal else None
    card_title = norm(text(heading)) if heading else ""
    modal_title = norm(text(title_el)) if title_el else ""
    sections = sections_of(body)
    parts = [card_title, norm(text(blurb_el)) if blurb_el else "", modal_title]
    for section in sections:
        if section["label"]:
            parts.append(section["label"])
        if section["type"] == "list":
            parts.extend(section["items"])
        elif section["type"] == "tables":
            for table in section["tables"]:
                if table["caption"]:
                    parts.append(table["caption"])
                for row in table["rows"]:
                    parts.extend(row)
        elif section["text"]:
            parts.append(section["text"])
    return {
        "name": card_title.replace("Coming Soon", "").strip(),
        "cardTitle": card_title,
        "image": image["attrs"].get("src", "") if image else "",
        "blurb": norm(text(blurb_el)) if blurb_el else "",
        "soon": bool(heading and first(heading, lambda el: has_class(el, "coming-soon-badge"))),
        "modalTitle": modal_title,
        "sections": sections,
        "parts": [part for part in parts if part],
    }


def parse_file(path):
    parser = Tree()
    parser.feed(path.read_text(encoding="utf-8"))
    nodes = []

    def walk(node):
        if isinstance(node, dict):
            nodes.append(node)
            for child in elements(node):
                walk(child)

    walk(parser.root)
    groups = []
    current = None
    for index, node in enumerate(nodes):
        if node["tag"] == "h1" and "display-5" not in classes(node):
            title = norm(text(node))
            if title and title not in ("Human Health Products", "Animal Health Products"):
                current = {"name": title, "products": []}
                groups.append(current)
        if has_class(node, "store-item"):
            modal = None
            for later in nodes[index + 1:]:
                if has_class(later, "store-item"):
                    break
                if has_class(later, "modal"):
                    modal = later
                    break
            if current is None:
                current = {"name": "Products", "products": []}
                groups.append(current)
            current["products"].append(product_parts(node, modal))
    return groups


def flatten(groups):
    lines = []
    for group in groups:
        for product in group["products"]:
            lines.append(" | ".join(product["parts"]))
    return lines


def write_js(path, payload):
    clean = []
    for group in payload["groups"]:
        products = []
        for product in group["products"]:
            item = dict(product)
            item.pop("parts", None)
            item.pop("cardTitle", None)
            products.append(item)
        clean.append({"name": group["name"], "products": products})
    payload = {"title": payload["title"], "groups": clean}
    path.write_text("window.AG_CATALOGUE = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")


def main():
    sample = (ROOT / "human-health-products.html").read_text(encoding="utf-8")
    if "store-item" not in sample:
        raise SystemExit("The catalogue HTML no longer contains the old store cards. Data files are already extracted; use node scripts/check-catalogue.mjs.")
    (ROOT / "js" / "data").mkdir(parents=True, exist_ok=True)
    baseline = {}
    reports = []
    for key, filename, title in (
        ("human", "human-health-products.html", "Human Health Products"),
        ("animal", "animal-health-products.html", "Animal Health Products"),
    ):
        groups = parse_file(ROOT / filename)
        original = flatten(groups)
        # Rebuild parts from the stored fields the same way the checker will.
        rebuilt = []
        for group in groups:
            for product in group["products"]:
                parts = [product["cardTitle"], product["blurb"], product["modalTitle"]]
                for section in product["sections"]:
                    if section["label"]:
                        parts.append(section["label"])
                    if section["type"] == "list":
                        parts.extend(section["items"])
                    elif section["type"] == "tables":
                        for table in section["tables"]:
                            if table["caption"]:
                                parts.append(table["caption"])
                            for row in table["rows"]:
                                parts.extend(row)
                    elif section["text"]:
                        parts.append(section["text"])
                rebuilt.append(" | ".join(part for part in parts if part))
        mismatches = [(i, original[i], rebuilt[i]) for i in range(len(original)) if original[i] != rebuilt[i]]
        count = sum(len(group["products"]) for group in groups)
        soon = [product["name"] for group in groups for product in group["products"] if product["soon"]]
        missing = [product["name"] for group in groups for product in group["products"] if not product["modalTitle"]]
        reports.append(f"{key}: {count} products, {len(groups)} groups, soon={soon or 'none'}, missing modal={missing or 'none'}, mismatches={len(mismatches)}")
        for mismatch in mismatches[:8]:
            reports.append("  " + mismatch[1][:180])
            reports.append("  != " + mismatch[2][:180])
        baseline[key] = original
        write_js(ROOT / "js" / "data" / f"{key}-health.js", {"title": title, "groups": groups})
    (ROOT / "docs" / "catalogue-baseline.json").write_text(json.dumps(baseline, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\n".join(reports))


if __name__ == "__main__":
    main()
