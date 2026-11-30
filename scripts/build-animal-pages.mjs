// Build a product detail page for every animal-health catalogue entry.
// Run from the repo root: node scripts/build-animal-pages.mjs
// Products that already have a page (Flytroler) are left as they are.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function martBuy(url) {
  const value = String(url || "").trim();
  return /^https:\/\/www\.ashwamedhmart\.com\/product\/\d+$/.test(value) ? value : "";
}

function buyMarkup(name, url, icon) {
  const href = martBuy(url);
  if (!href) return "";
  const lead = icon ? '<i data-lucide="shopping-cart" aria-hidden="true"></i>' : "";
  return `<a class="az-btn az-btn-primary" href="${href}" target="_blank" rel="noopener noreferrer">${lead}Buy ${esc(name)}</a>`;
}
const leaf = '<svg class="l1" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false"><path d="M50 4C22 20 10 48 18 80c4 10 10 14 16 14 30-6 52-30 48-62C80 20 66 10 50 4zm-2 16c10 8 16 20 16 36-6-4-12-10-16-18-4-6-2-12 0-18z"/></svg><svg class="l2" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false"><path d="M50 4C22 20 10 48 18 80c4 10 10 14 16 14 30-6 52-30 48-62C80 20 66 10 50 4zm-2 16c10 8 16 20 16 36-6-4-12-10-16-18-4-6-2-12 0-18z"/></svg>';

const window = {};
const source = readFileSync(join(root, "js/data/animal-health.js"), "utf8");
Function("window", source)(window);
const data = window.AG_CATALOGUE;

function esc(value) {
  return String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

function enquireHref(name) {
  const sentence = "Hello, I would like to enquire about " + name;
  const text = encodeURIComponent(/[.!?]$/.test(name) ? sentence : sentence + ".");
  return "https://wa.me/917768004545?text=" + text;
}

function slug(value) {
  return String(value).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function heading(label) {
  return String(label || "").replace(/:\s*$/, "").trim();
}

const taken = new Set(readdirSync(join(root, "products")).filter((name) => name.endsWith(".html")).map((name) => name.slice(0, -5)));
const names = [];
data.groups.forEach((group) => group.products.forEach((product) => names.push(product.name)));
const counts = names.reduce((map, name) => map.set(name, (map.get(name) || 0) + 1), new Map());

function imageStem(product) {
  const file = String(product.image || "").split("/").pop() || "";
  return slug(file.replace(/\.[a-z0-9]+$/i, ""));
}

function pageSlug(product, group) {
  if (product.page === "products/flytroler.html") {
    taken.add("flytroler");
    return null;
  }
  if (product.page && String(product.page).startsWith("products/") && String(product.page).endsWith(".html")) {
    const existing = String(product.page).slice("products/".length, -".html".length);
    taken.add(existing);
    return existing;
  }
  const base = counts.get(product.name) > 1 ? slug(product.name + " " + group.name) : slug(product.name);
  let next = base || "product";
  if (taken.has(next)) {
    const stem = imageStem(product);
    if (stem) next = (base || "product") + "-" + stem;
  }
  let n = 2;
  while (taken.has(next)) {
    next = (base || "product") + "-" + n;
    n += 1;
  }
  taken.add(next);
  return next;
}

function presentation(product) {
  const found = (product.sections || []).find((section) => heading(section.label).toLowerCase() === "presentation");
  return found && found.items ? found.items.filter(Boolean) : [];
}

function packCopy(items) {
  const sizes = items.flatMap((item) => String(item).split(",")).map((item) => item.trim()).filter(Boolean);
  if (!sizes.length) return null;
  const sentence = sizes.length === 1
    ? "Available in packing sizes " + sizes[0] + "."
    : sizes.length === 2
      ? "Available in packing sizes " + sizes[0] + " and " + sizes[1] + "."
      : "Available in packing sizes " + sizes.slice(0, -1).join(", ") + " and " + sizes[sizes.length - 1] + ".";
  return { sentence, sticky: sizes.join(", ") };
}

function kind(label, items) {
  const text = heading(label).toLowerCase();
  if (text.startsWith("benefit")) return "benefits";
  if (text.includes("ingredient")) return "chips";
  if (text.startsWith("dosage") || text.startsWith("duration")) return "steps";
  if (text.startsWith("about")) return "about";
  if (items.every((item) => item.length <= 42)) return "chips";
  return "list";
}

function tableHtml(tables) {
  return (tables || []).map((table) => {
    const caption = table.caption ? '<p class="az-table-cap">' + esc(table.caption) + "</p>" : "";
    const rows = (table.rows || []).map((row) => "<tr>" + row.map((cell) => "<td>" + esc(cell) + "</td>").join("") + "</tr>").join("");
    return '<div class="az-table-wrap">' + caption + '<table class="az-table is-fit"><tbody>' + rows + "</tbody></table></div>";
  }).join("");
}

function sectionBody(section) {
  if (section.type === "tables") return tableHtml(section.tables);
  if (section.type === "list") {
    const items = section.items || [];
    const mode = kind(section.label, items);
    if (mode === "chips") {
      return '<ul class="az-chips">' + items.map((item) => "<li>" + esc(item) + "</li>").join("") + "</ul>";
    }
    if (mode === "steps") {
      return '<ol class="az-tl">' + items.map((item) => "<li><p>" + esc(item) + "</p></li>").join("") + "</ol>";
    }
    if (mode === "about") {
      return items.map((item) => "<p>" + esc(item) + "</p>").join("");
    }
    return '<ul class="az-benefits">' + items.map((item, index) => {
      const feature = index === 0 ? " is-feature" : "";
      return '<li class="az-ben' + feature + '"><span class="az-ben-ic"><i data-lucide="leaf" aria-hidden="true"></i></span><div><p>' + esc(item) + "</p></div></li>";
    }).join("") + "</ul>";
  }
  if (section.text) return "<p>" + esc(section.text) + "</p>";
  return "";
}

function pageHtml(product, group, file) {
  const name = product.name;
  const blurb = product.blurb || "";
  const image = "../" + String(product.image || "").replace(/^\/+/, "");
  const absolute = "https://ashwamedhgroup.com/" + encodeURI(String(product.image || "").replace(/^\/+/, ""));
  const extra = (product.sections || []).filter((section) => section.text && section.text.trim() && section.text.trim() !== blurb.trim());
  const blocks = (product.sections || []).filter((section) => section.label && ((section.items && section.items.length) || section.text || (section.tables && section.tables.length)));
  const ids = [];
  function uniqueId(label) {
    const base = slug(heading(label)) || "details";
    let id = base;
    let n = 2;
    while (ids.includes(id)) {
      id = base + "-" + n;
      n += 1;
    }
    ids.push(id);
    return id;
  }
  const rendered = blocks.map((section) => {
    const title = heading(section.label);
    return { id: uniqueId(title), title, html: sectionBody(section) };
  }).filter((block) => block.html);
  const nav = ['<li><a href="#specifications">Specifications</a></li>'].concat(rendered.map((block) => '<li><a href="#' + block.id + '">' + esc(block.title) + "</a></li>")).join("");
  const tones = ["", "is-white", "is-tint"];
  const sections = rendered.map((block, index) => {
    const tone = tones[index % tones.length];
    return '<section class="az-sec' + (tone ? " " + tone : "") + '" id="' + block.id + '" aria-labelledby="h-' + block.id + '"><div class="az-wrap"><div class="az-head"><span class="az-eyebrow">' + esc(group.name) + "</span><h2 id=\"h-" + block.id + '">' + esc(block.title) + "</h2></div>" + block.html + "</div></section>";
  }).join("\n");
  const soon = product.soon ? '<p class="az-note">Coming Soon</p>' : "";
  const packs = packCopy(presentation(product));
  const packLine = packs ? '<p class="rp-sizes">' + esc(packs.sentence) + "</p>\n          " : "";
  const ctaText = packs ? packs.sentence : blurb;
  const stickyLabel = packs ? "Packing sizes" : group.name;
  const stickyValue = packs ? packs.sticky : name;
  const sub = extra.map((section) => '<p class="az-sub">' + esc(section.text) + "</p>").join("");
  const description = blurb || name;
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    category: "Animal Health",
    image: absolute,
    brand: { "@type": "Brand", name: "Ashwamedh" }
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<script>
    try {
      var savedTheme = localStorage.getItem("ag-theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
    } catch (e) {}
  </script>
<title>${esc(name)} | Animal Health | Ashwamedh</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="https://ashwamedhgroup.com/products/${file}.html" />
<meta property="og:type" content="product" />
<meta property="og:title" content="${esc(name)} | Ashwamedh" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="https://ashwamedhgroup.com/products/${file}.html" />
<meta property="og:image" content="${esc(absolute)}" />
<meta name="theme-color" content="#1b8049" />
<link href="../img/favicon.ico" rel="icon" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2" />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=swap" rel="stylesheet" />
<script src="../js/vendor/lucide-1.81.0.min.js"></script>
<link href="../css/product-detail.css" rel="stylesheet" />
<script type="application/ld+json">${json}</script>
<link href="../css/site-shell.css" rel="stylesheet" />
</head>
<body class="az-page">
<!-- ag:navbar -->
<!-- /ag:navbar -->
<main id="product">
  <section class="az-hero" aria-labelledby="azTitle">
    <div class="az-wrap">
      <nav class="az-crumb" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li><a href="../animal-health-products.html">Animal Health</a></li><li><span aria-current="page">${esc(name)}</span></li></ol></nav>
      <div class="az-hero-grid">
        <div class="az-media"><figure class="az-frame">${leaf}<img src="${esc(encodeURI(image))}" alt="${esc(name + " product packaging")}" fetchpriority="high" decoding="async" /></figure></div>
        <div class="az-info">
          <span class="az-badge"><i data-lucide="paw-print" aria-hidden="true"></i>Animal Health · ${esc(group.name)}</span>
          <h1 id="azTitle">${esc(name)}</h1>
          <p class="az-lead">${esc(blurb)}</p>
          ${sub}
          ${soon}
          ${packLine}<div class="az-actions" id="azActions">${buyMarkup(name, product.buy, true)}<a class="az-btn az-btn-ghost" href="${enquireHref(name)}" target="_blank" rel="noopener noreferrer">Enquire Now</a></div>
          <dl class="az-keyfacts"><div><dt>Category</dt><dd>${esc(group.name)}</dd></div><div><dt>Range</dt><dd>Animal Health</dd></div></dl>
        </div>
      </div>
    </div>
  </section>
  <nav class="az-subnav" id="azSub" aria-label="On this page"><div class="az-wrap"><ul>${nav}</ul></div></nav>
  <section class="az-sec is-white" id="specifications" aria-labelledby="h-specifications">
    <div class="az-wrap">
      <div class="az-head"><span class="az-eyebrow">Product data</span><h2 id="h-specifications">Specifications</h2></div>
      <dl class="az-specs">
        <div><i data-lucide="tag" aria-hidden="true"></i><dt>Category</dt><dd>${esc(group.name)}</dd></div>
        <div><i data-lucide="paw-print" aria-hidden="true"></i><dt>Range</dt><dd>Animal Health</dd></div>
        ${product.soon ? '<div><i data-lucide="clock" aria-hidden="true"></i><dt>Status</dt><dd>Coming Soon</dd></div>' : ""}
      </dl>
    </div>
  </section>
${sections}
  <section class="az-cta" aria-label="Order or enquire"><div class="az-wrap"><div class="az-cta-in"><div><h2>${esc(name)}</h2><p>${esc(ctaText)}</p></div><div class="az-actions">${buyMarkup(name, product.buy, true)}<a class="az-btn az-btn-ghost" href="${enquireHref(name)}" target="_blank" rel="noopener noreferrer">Enquire Now</a></div></div></div></section>
</main>
${martBuy(product.buy) ? `<div class="az-sticky" id="azSticky"><div><small>${esc(stickyLabel)}</small><b>${esc(stickyValue)}</b></div>${buyMarkup(name, product.buy, false)}</div>` : ""}
<!-- ag:footer -->
<!-- /ag:footer -->
<script>
(function () {
  var root = document.documentElement;
  var nav = document.getElementById('siteNav');
  var sub = document.getElementById('azSub');
  function setOffsets() {
    var n = nav ? nav.offsetHeight : 0;
    var s = sub ? sub.offsetHeight : 0;
    root.style.setProperty('--az-nav', n + 'px');
    root.style.setProperty('--az-offset', (n + s) + 'px');
  }
  window.addEventListener('resize', setOffsets);
  window.addEventListener('load', setOffsets);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(setOffsets);
    if (nav) ro.observe(nav);
    if (sub) ro.observe(sub);
  }
  setOffsets();
  var links = Array.prototype.slice.call(document.querySelectorAll('.az-subnav a'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('is-on'); a.removeAttribute('aria-current'); });
          var a = map[e.target.id];
          if (a) {
            a.classList.add('is-on'); a.setAttribute('aria-current', 'true');
            var bar = a.parentNode.parentNode;
            if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = a.offsetLeft - 16;
          }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  var bar = document.getElementById('azSticky');
  var actions = document.getElementById('azActions');
  var cta = document.querySelector('.az-cta');
  if (bar && actions && 'IntersectionObserver' in window) {
    var hidden = { a: false, c: false };
    function update() { bar.classList.toggle('is-on', hidden.a && !hidden.c); }
    new IntersectionObserver(function (en) {
      hidden.a = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; update();
    }).observe(actions);
    if (cta) new IntersectionObserver(function (en) { hidden.c = en[0].isIntersecting; update(); }).observe(cta);
  }
  if (window.lucide) lucide.createIcons({ attrs: { "stroke-width": 1.75, width: 20, height: 20 } });
})();
</script>
<script src="../js/theme.js" defer></script>
<script src="../js/motion.js" defer></script>
<script src="../js/nav.js" defer></script>
</body>
</html>
`;
}

const written = [];
const kept = [];
data.groups.forEach((group) => {
  group.products.forEach((product) => {
    const file = pageSlug(product, group);
    if (!file) {
      product.buy = martBuy(product.buy);
      kept.push(product.name + " kept " + product.page);
      return;
    }
    product.page = "products/" + file + ".html";
    product.buy = martBuy(product.buy);
    if (!product.pack) {
      const packs = presentation(product);
      if (packs.length) product.pack = packs.join(", ");
    }
    writeFileSync(join(root, "products", file + ".html"), pageHtml(product, group, file));
    written.push(group.name + " / " + product.name + " -> " + file + ".html");
  });
});
writeFileSync(join(root, "js/data/animal-health.js"), "window.AG_CATALOGUE = " + JSON.stringify(data, null, 2) + ";\n");
console.log(written.length + " animal product pages");
written.forEach((line) => console.log(line));
kept.forEach((line) => console.log(line));
