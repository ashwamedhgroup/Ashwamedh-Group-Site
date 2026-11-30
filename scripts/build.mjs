// Inject docs/partials/navbar.html and footer.html into static pages.
// Run from the repo root: node scripts/build.mjs
// Only files that already contain the ag:navbar / ag:footer markers are rewritten.
// Phase A marks index.html. Later phases add the same markers as each page is redesigned.

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const pages = [
  "index.html",
  "about-company.html",
  "leadership.html",
  "nextGenLeadership.html",
  "successStories.html",
  "group-of-companies.html",
  "company-profile.html",
  "testimonials.html",
  "contact-us.html",
  "privacy.html",
  "careers.html",
  "all-products.html",
  "human-health-products.html",
  "animal-health-products.html",
  "plant-health-products.html",
  "thankyou.html",
  "404.html",
];

const activeIds = {
  "index.html": ["home"],
  "about-company.html": ["about", "about-company"],
  "leadership.html": ["about", "leadership"],
  "nextGenLeadership.html": ["about", "next-gen"],
  "successStories.html": ["about", "success"],
  "group-of-companies.html": ["about", "group"],
  "company-profile.html": ["about", "profile"],
  "testimonials.html": ["testimonials"],
  "contact-us.html": ["contact"],
  "privacy.html": [],
  "careers.html": ["careers"],
  "all-products.html": ["products"],
  "plant-health-products.html": ["products", "plant"],
  "human-health-products.html": ["products", "human"],
  "animal-health-products.html": ["products", "animal"],
  "thankyou.html": [],
  "404.html": [],
};

const currentId = {
  "index.html": "home",
  "about-company.html": "about-company",
  "leadership.html": "leadership",
  "nextGenLeadership.html": "next-gen",
  "successStories.html": "success",
  "group-of-companies.html": "group",
  "company-profile.html": "profile",
  "testimonials.html": "testimonials",
  "contact-us.html": "contact",
  "privacy.html": "",
  "careers.html": "careers",
  "all-products.html": "",
  "plant-health-products.html": "plant",
  "human-health-products.html": "human",
  "animal-health-products.html": "animal",
  "thankyou.html": "",
  "404.html": "",
};

function catalogueOf(html) {
  const crumb = html.match(/<nav class="az-crumb"[\s\S]*?<\/nav>/);
  const blob = crumb ? crumb[0] : "";
  if (blob.includes("plant-health-products.html")) return "plant";
  if (blob.includes("human-health-products.html")) return "human";
  if (blob.includes("animal-health-products.html")) return "animal";
  return "";
}

function stateFor(file, html) {
  if (activeIds[file]) {
    return { active: new Set(activeIds[file]), current: currentId[file] || "" };
  }
  const cat = file.startsWith("products/") ? catalogueOf(html) : "";
  return { active: new Set(cat ? ["products", cat] : []), current: cat };
}

function renderNav(file, html) {
  const { active, current } = stateFor(file, html);
  const skip = file.startsWith("products/") ? "#product" : "#main";
  const source = readFileSync(join(root, "docs/partials/navbar.html"), "utf8");
  return source
    .replaceAll("{{skip}}", skip)
    .replace(/\{\{active:([a-z0-9-]+)\}\}/g, (_, id) => (active.has(id) ? " is-current" : ""))
    .replace(/\{\{current:([a-z0-9-]+)\}\}/g, (_, id) => (id === current ? ' aria-current="page"' : ""))
    .trim();
}

function renderFooter() {
  return readFileSync(join(root, "docs/partials/footer.html"), "utf8").trim();
}

function replaceBlock(html, name, inner) {
  const pattern = new RegExp(`<!-- ag:${name} -->[\\s\\S]*?<!-- /ag:${name} -->`);
  if (!pattern.test(html)) return null;
  return html.replace(pattern, `<!-- ag:${name} -->\n${inner}\n<!-- /ag:${name} -->`);
}

const productPages = readdirSync(join(root, "products"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => "products/" + name);

let updated = 0;
for (const file of pages.concat(productPages)) {
  const path = join(root, file);
  let html;
  try {
    html = readFileSync(path, "utf8");
  } catch {
    console.log("missing " + file);
    continue;
  }
  if (!html.includes("<!-- ag:navbar -->")) {
    console.log("skip   " + file + " (no markers yet)");
    continue;
  }
  const nextNav = replaceBlock(html, "navbar", renderNav(file, html));
  const next = replaceBlock(nextNav, "footer", renderFooter());
  if (next.includes("{{active:") || next.includes("{{current:") || next.includes("{{skip}}")) {
    throw new Error("Unresolved partial token left in " + file);
  }
  if (next !== html) writeFileSync(path, next);
  updated += 1;
  console.log("built  " + file);
}

console.log(updated + " page(s) with shared navbar and footer.");

for (const script of ["gen-discoverability.mjs", "gen-sitemap.mjs", "publish.mjs"]) {
  const result = spawnSync(process.execPath, [join(root, "scripts", script)], { stdio: "inherit" });
  if (result.status) process.exit(result.status);
}
