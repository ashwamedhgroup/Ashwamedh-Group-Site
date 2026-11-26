// Check the published site at phone, tablet, and desktop widths.
// Usage: node scripts/responsive-check.mjs
// Serves public/ on a local port, writes screenshots to .responsive/, and prints a report.
// Run node scripts/build.mjs first so public/ matches the source.
// Decorative art inside an overflow box, desktop Shop Now, carousel dots,
// and eyebrow labels are not reported. Body copy under 14px is.
import { createServer } from "node:http";
import { readFileSync, mkdirSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "public");
const outDir = join(root, ".responsive");
const widths = [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920, 2560];
const extra = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
];

const types = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  json: "application/json",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  ico: "image/x-icon",
  woff2: "font/woff2",
  xml: "application/xml",
  txt: "text/plain",
};

function heightFor(width) {
  if (width <= 430) return 844;
  if (width <= 600) return 960;
  if (width <= 820) return 1024;
  if (width <= 1024) return 768;
  if (width <= 1440) return 900;
  if (width <= 1920) return 1080;
  return 1440;
}

function pages() {
  const fixed = [
    ["home", "index.html"],
    ["about", "about-company.html"],
    ["leadership", "leadership.html"],
    ["next-gen", "nextGenLeadership.html"],
    ["success", "successStories.html"],
    ["group", "group-of-companies.html"],
    ["profile", "company-profile.html"],
    ["testimonials", "testimonials.html"],
    ["contact", "contact-us.html"],
    ["careers", "careers.html"],
    ["thankyou", "thankyou.html"],
    ["all-products", "all-products.html"],
    ["catalogue-plant", "plant-health-products.html"],
    ["catalogue-human", "human-health-products.html"],
    ["catalogue-animal", "animal-health-products.html"],
    ["product-plant", "products/floramix.html"],
    ["product-human", "products/orthorelif.html"],
    ["product-animal", "products/gutwellpro.html"],
    ["product-replace", "products/replace-1-5-as.html"],
    ["product-flytroler", "products/flytroler.html"],
  ];
  let longestName = { n: 0, file: "products/floramix.html" };
  let longestCopy = { n: 0, file: "products/floramix.html" };
  for (const name of readdirSync(join(site, "products"))) {
    if (!name.endsWith(".html")) continue;
    const html = readFileSync(join(site, "products", name), "utf8");
    const title = (html.match(/<h1 id="azTitle">([^<]*)<\/h1>/) || ["", ""])[1];
    const lead = (html.match(/<p class="az-lead">([^<]*)<\/p>/) || ["", ""])[1];
    if (title.length > longestName.n) longestName = { n: title.length, file: "products/" + name, title };
    if (lead.length > longestCopy.n) longestCopy = { n: lead.length, file: "products/" + name, title };
  }
  fixed.push(["product-long-name", longestName.file]);
  if (longestCopy.file !== longestName.file) fixed.push(["product-long-copy", longestCopy.file]);
  return { fixed, longestName, longestCopy };
}

function listen() {
  const server = createServer((req, res) => {
    const url = decodeURIComponent((req.url || "/").split("?")[0]);
    let rel = url === "/" ? "index.html" : url.replace(/^\//, "");
    let path = normalize(join(site, rel));
    if (!path.startsWith(site)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
    if (!existsSync(path)) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    const ext = extname(path).slice(1).toLowerCase();
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(readFileSync(path));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

const audit = `(() => {
  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("is-in");
    el.style.opacity = "1";
    el.style.translate = "none";
  });
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const issues = [];
  const seen = new Set();
  function add(kind, el, detail) {
    const key = kind + "|" + detail;
    if (seen.has(key)) return;
    seen.add(key);
    issues.push({ kind, detail });
  }
  function hidden(el) {
    if (el.closest(".visually-hidden, [hidden]")) return true;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return true;
    const r = el.getBoundingClientRect();
    return r.width < 1 && r.height < 1;
  }
  function clippedByFitAncestor(el) {
    let node = el.parentElement;
    while (node && node !== document.body) {
      if (node.classList && (node.classList.contains("az-page") || node.classList.contains("ag"))) {
        node = node.parentElement;
        continue;
      }
      const cs = getComputedStyle(node);
      if (cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.overflow === "hidden") {
        const r = node.getBoundingClientRect();
        if (r.left >= -2 && r.right <= vw + 2) return true;
      }
      node = node.parentElement;
    }
    return false;
  }
  function label(el) {
    const id = el.id ? "#" + el.id : "";
    const cls = (el.className && typeof el.className === "string") ? "." + el.className.trim().split(/\\s+/).slice(0, 3).join(".") : "";
    return el.tagName.toLowerCase() + id + cls;
  }
  function scrollParent(el) {
    let node = el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.classList && (node.classList.contains("az-page") || node.classList.contains("ag"))) {
        node = node.parentElement;
        continue;
      }
      const cs = getComputedStyle(node);
      const clips = cs.overflowX === "auto" || cs.overflowX === "scroll";
      if (clips && node.scrollWidth > node.clientWidth + 1 && node.getBoundingClientRect().width <= vw + 2) return node;
      node = node.parentElement;
    }
    return null;
  }
  const doc = document.documentElement;
  const overflow = doc.scrollWidth - vw;
  if (overflow > 1) {
    let cause = "documentElement";
    let worst = 0;
    for (const el of document.body.querySelectorAll("*")) {
      if (hidden(el)) continue;
      if (scrollParent(el)) continue;
      const r = el.getBoundingClientRect();
      const past = r.right - vw;
      if (past > worst && r.left < vw) {
        worst = past;
        cause = label(el);
      }
    }
    add("horizontal-scroll", doc, "scrollWidth " + doc.scrollWidth + " > " + vw + " caused by " + cause);
  }
  for (const el of document.body.querySelectorAll("*")) {
    if (hidden(el)) continue;
    if (scrollParent(el) || clippedByFitAncestor(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 2 && r.left < vw - 1 && r.width < vw * 1.5) {
      add("past-edge", el, label(el) + " right " + Math.round(r.right) + " > " + vw);
    }
  }
  const textSel = "h1,h2,h3,p,.az-lead,.az-sub,.ag-card h3,.card-title";
  for (const el of document.querySelectorAll(textSel)) {
    if (hidden(el)) continue;
    const cs = getComputedStyle(el);
    const clippedX = el.scrollWidth > el.clientWidth + 4 && (cs.overflowX === "hidden" || cs.overflowX === "clip");
    const clamped = cs.webkitLineClamp && cs.webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 4;
    if (clippedX || clamped) add("clipped", el, label(el) + " " + (el.textContent || "").trim().slice(0, 60));
  }
  const primary = "button, .az-btn, .ag-btn, .navbar-toggler, .site-shop, .site-theme, input[type=submit], button[type=submit], summary, .az-social a, .ag-social a, #chips button, #chips a, .az-chip";
  const menu = vw < 992 ? ", .nav-link, .dropdown-item" : "";
  for (const el of document.querySelectorAll(primary + menu)) {
    if (hidden(el)) continue;
    if (vw >= 992 && el.matches(".nav-link, .dropdown-item, .site-shop")) continue;
    if (el.closest(".reel-dots")) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    if (r.width < 44 || r.height < 44) {
      if (el.closest("p, .az-crumb, .ag-seo-list")) continue;
      add("tap-target", el, label(el) + " " + Math.round(r.width) + "x" + Math.round(r.height) + " " + (el.textContent || "").trim().slice(0, 40));
    }
  }
  for (const img of document.querySelectorAll("img")) {
    if (hidden(img)) continue;
    if (clippedByFitAncestor(img)) continue;
    const parent = img.parentElement;
    if (!parent) continue;
    const ir = img.getBoundingClientRect();
    const pr = parent.getBoundingClientRect();
    if (ir.width > pr.width + 2 && ir.right > vw + 2) add("image-wide", img, label(img) + " " + Math.round(ir.width) + " > parent " + Math.round(pr.width));
  }
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" && cs.position !== "sticky") continue;
    if (hidden(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 8 || r.top >= vh - 1) continue;
    const covers = r.top < 80 && r.bottom > 48;
    const h1 = document.querySelector("h1");
    if (covers && h1 && cs.position === "sticky") {
      const hr = h1.getBoundingClientRect();
      if (hr.top < r.bottom - 4 && hr.bottom > r.top) add("sticky-cover", el, label(el) + " covers h1");
    }
    if (cs.position === "fixed" && r.top > vh * 0.55) {
      const hit = document.elementFromPoint(vw / 2, Math.min(vh - 8, r.top - 8));
      if (hit && !el.contains(hit) && hit.closest("a,button")) add("sticky-cover", el, label(el) + " covers " + label(hit));
    }
  }
  const bodySel = "main p, .az-lead, .hero-lead, .lede";
  for (const el of document.querySelectorAll(bodySel)) {
    if (hidden(el)) continue;
    if (el.closest(".az-eyebrow, .az-badge, .az-crumb, .az-dose, .ag-eyebrow, .eyebrow, .pill, small, figcaption")) continue;
    if (el.matches(".az-dose-k, .az-dose-n, .ag-eyebrow, .eyebrow, .pill, .era-span, .beat-mark, .cat-kicker, .cat-pack, .clip-sum, .rp-kicker")) continue;
    if (el.closest(".ag-member")) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    const limit = 14;
    if (size < limit - 0.2) add("small-type", el, label(el) + " " + size + "px " + (el.textContent || "").trim().slice(0, 40));
  }
  const vp = document.querySelector('meta[name="viewport"]');
  const content = vp ? vp.getAttribute("content") || "" : "";
  if (!vp) add("viewport", document.head, "missing viewport");
  if (/user-scalable\\s*=\\s*no/i.test(content) || /maximum-scale\\s*=\\s*1\\b/i.test(content)) {
    add("viewport", vp, content);
  }
  return issues;
})()`;

function slug(name, width, height) {
  return name + "-" + width + "x" + height;
}

const server = await listen();
const port = server.address().port;
const { fixed, longestName, longestCopy } = pages();
console.log("longest name: " + longestName.title + " (" + longestName.file + ")");
console.log("longest lead: " + (longestCopy.title || "") + " (" + longestCopy.file + ", " + longestCopy.n + " chars)");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const report = [];
let shots = 0;
for (const [name, file] of fixed) {
  const page = await browser.newPage();
  const sizes = [
    ...widths.map((width) => ({ width, height: heightFor(width) })),
    ...extra,
  ];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const url = "http://127.0.0.1:" + port + "/" + file;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:.01ms !important;animation-delay:0s !important;transition:none !important;}" });
    await page.evaluate(() => Promise.race([
      Promise.all([
        document.fonts ? document.fonts.ready : Promise.resolve(),
        ...[...document.images].filter((img) => !img.complete).map((img) => new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        })),
      ]),
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]));
    const issues = await page.evaluate((source) => (0, eval)(source), audit);
    const shot = join(outDir, slug(name, size.width, size.height) + ".png");
    await page.screenshot({ path: shot });
    shots += 1;
    if (issues.length) report.push({ page: name, file, width: size.width, height: size.height, issues });
  }
  await page.close();
}
await browser.close();
server.close();

writeFileSync(join(outDir, "report.json"), JSON.stringify(report, null, 2));
const counts = {};
console.log("\\nscreenshots " + shots);
if (!report.length) console.log("no issues");
for (const row of report) {
  console.log("\\n" + row.page + " " + row.width + "x" + row.height + " (" + row.file + ")");
  for (const issue of row.issues) {
    counts[issue.kind] = (counts[issue.kind] || 0) + 1;
    console.log("  " + issue.kind + ": " + issue.detail);
  }
}
console.log("\\ncounts " + JSON.stringify(counts));
if (report.some((row) => row.issues.some((issue) => issue.kind === "horizontal-scroll"))) process.exitCode = 2;
