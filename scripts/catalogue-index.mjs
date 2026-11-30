// Shared product index for the sitemap, the catalogue link lists, and all-products.html.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const ORIGIN = "https://ashwamedhgroup.com";

export const MARKETING = [
  ["index.html", ""],
  ["about-company.html", "about-company.html"],
  ["leadership.html", "leadership.html"],
  ["nextGenLeadership.html", "nextGenLeadership.html"],
  ["successStories.html", "successStories.html"],
  ["group-of-companies.html", "group-of-companies.html"],
  ["company-profile.html", "company-profile.html"],
  ["testimonials.html", "testimonials.html"],
  ["contact-us.html", "contact-us.html"],
  ["privacy.html", "privacy.html"],
  ["careers.html", "careers.html"],
  ["all-products.html", "all-products.html"],
  ["plant-health-products.html", "plant-health-products.html"],
  ["human-health-products.html", "human-health-products.html"],
  ["animal-health-products.html", "animal-health-products.html"],
];

function readAssign(path, name) {
  const text = readFileSync(path, "utf8");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("No object in " + path + " for " + name);
  return JSON.parse(text.slice(start, end + 1));
}

function byName(a, b) {
  return a.name.localeCompare(b.name, "en");
}

export function loadGroups(root) {
  const plant = readAssign(join(root, "js/data/plant-health.js"), "AG_PLANT");
  const human = readAssign(join(root, "js/data/human-health.js"), "AG_CATALOGUE");
  const animal = readAssign(join(root, "js/data/animal-health.js"), "AG_CATALOGUE");

  const groups = [
    {
      key: "plant",
      label: "Plant Health",
      range: "Plant",
      catalogue: "plant-health-products.html",
      summary: "Browse every plant health product",
      items: Object.entries(plant.PAGES || {})
        .filter(([, value]) => value && value.page)
        .map(([name, value]) => ({ name, href: value.page, file: value.page })),
    },
    {
      key: "human",
      label: "Human Health",
      range: "Human",
      catalogue: "human-health-products.html",
      summary: "Browse every human health product",
      items: human.groups.flatMap((group) =>
        (group.products || [])
          .filter((product) => product.page)
          .map((product) => ({
            name: product.name,
            href: product.page,
            file: product.page,
            group: group.name,
          }))
      ),
    },
    {
      key: "animal",
      label: "Animal Health",
      range: "Animal",
      catalogue: "animal-health-products.html",
      summary: "Browse every animal health product",
      items: animal.groups.flatMap((group) =>
        (group.products || [])
          .filter((product) => product.page)
          .map((product) => ({
            name: product.name,
            href: product.page,
            file: product.page,
            group: group.name,
          }))
      ),
    },
  ];

  for (const group of groups) group.items.sort(byName);

  const files = readdirSync(join(root, "products")).filter((name) => name.endsWith(".html")).sort();
  const linked = new Set(groups.flatMap((group) => group.items.map((item) => item.file.replace(/\\/g, "/"))));
  const missing = files.filter((name) => !linked.has("products/" + name));
  const extra = [...linked].filter((file) => !files.includes(file.replace(/^products\//, "")));
  if (missing.length || extra.length) {
    throw new Error(
      "Product index mismatch. html=" +
        files.length +
        " linked=" +
        linked.size +
        " missing=" +
        missing.join(",") +
        " extra=" +
        extra.join(",")
    );
  }
  return { groups, files };
}

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
let commitDates;

function loadCommitDates() {
  if (commitDates) return commitDates;
  commitDates = new Map();
  try {
    const out = execFileSync("git", ["log", "--format=%cs", "--name-only"], {
      cwd: repoRoot,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    let date = "";
    for (const line of out.split(/\r?\n/)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(line)) {
        date = line;
        continue;
      }
      const file = line.trim().replace(/\\/g, "/");
      if (!file || !date || commitDates.has(file)) continue;
      commitDates.set(file, date);
    }
  } catch {
    commitDates = new Map();
  }
  return commitDates;
}

export function lastmod(path) {
  const rel = relative(repoRoot, path).replace(/\\/g, "/");
  return loadCommitDates().get(rel) || statSync(path).mtime.toISOString().slice(0, 10);
}

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
