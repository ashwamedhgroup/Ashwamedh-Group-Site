// Check links, sitemap coverage, and the one-title / one-description contract.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
if (!existsSync(join(root, "index.html"))) {
  console.log("public/ is missing. Run node scripts/build.mjs first.");
  process.exit(1);
}
const errors = [];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}

const pages = walk(root).filter((file) => !file.includes(join("docs", "partials")));
const products = readdirSync(join(root, "products")).filter((name) => name.endsWith(".html"));

function fail(message) {
  errors.push(message);
}

const titles = new Map();
for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const rel = file.slice(root.length + 1).replace(/\\/g, "/");
  const title = html.match(/<title>[^<]*<\/title>/g) || [];
  const desc = html.match(/<meta name="description"/g) || [];
  const canon = html.match(/<link rel="canonical"/g) || [];
  const h1 = html.match(/<h1[\s>]/g) || [];
  if (title.length !== 1) fail(rel + " titles " + title.length);
  if (desc.length !== 1) fail(rel + " descriptions " + desc.length);
  if (rel === "thankyou.html") {
    if (canon.length) fail("thankyou has a canonical");
    if (!html.includes('name="robots" content="noindex,follow"')) fail("thankyou missing noindex");
  } else if (canon.length !== 1) fail(rel + " canonicals " + canon.length);
  if (h1.length !== 1) fail(rel + " h1 " + h1.length);
  if (rel.startsWith("products/")) {
    const text = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
    if (titles.has(text)) fail("duplicate title " + text);
    titles.set(text, rel);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(match[1]); } catch (error) { fail(rel + " json-ld " + error.message); }
  }
  const attr = /(?:href|src)="([^"]+)"/g;
  for (const found of html.matchAll(attr)) {
    let url = found[1];
    if (!url || /^(?:https?:|mailto:|tel:|javascript:|#|data:)/.test(url)) continue;
    url = url.split("#")[0].split("?")[0];
    if (!url) continue;
    const abs = resolve(dirname(file), decodeURIComponent(url));
    if (!existsSync(abs) || !statSync(abs).isFile()) fail(rel + " missing " + found[1]);
  }
}

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const productLocs = locs.filter((loc) => loc.includes("/products/"));
if (productLocs.length !== 127) fail("sitemap products " + productLocs.length);
if (locs.some((loc) => loc.includes("thankyou"))) fail("sitemap includes thankyou");
const all = readFileSync(join(root, "all-products.html"), "utf8");
const catalogues = {
  plant: readFileSync(join(root, "plant-health-products.html"), "utf8"),
  human: readFileSync(join(root, "human-health-products.html"), "utf8"),
  animal: readFileSync(join(root, "animal-health-products.html"), "utf8"),
};
for (const name of products) {
  const href = "products/" + name;
  if (!productLocs.includes("https://ashwamedhgroup.com/" + href)) fail("sitemap missing " + href);
  if (!all.includes('href="' + href + '"')) fail("all-products missing " + href);
  const page = readFileSync(join(root, "products", name), "utf8");
  const crumb = (page.match(/class="az-crumb"[\s\S]*?href="\.\.\/(plant|human|animal)-health-products\.html"/) || [])[1] || "plant";
  if (!catalogues[crumb].includes('href="' + href + '"')) fail(crumb + " list missing " + href);
}
for (const file of ["plant-health-products.html", "human-health-products.html", "animal-health-products.html"]) {
  const html = readFileSync(join(root, file), "utf8");
  for (const id of ["q", "chips", "list", "empty", "status"]) {
    if (!html.includes('id="' + id + '"')) fail(file + " missing #" + id);
  }
}

if (errors.length) {
  console.log(errors.slice(0, 40).join("\n"));
  console.log(errors.length + " problems");
  process.exit(1);
}
console.log("ok pages " + pages.length + " products " + products.length + " sitemap " + locs.length);
