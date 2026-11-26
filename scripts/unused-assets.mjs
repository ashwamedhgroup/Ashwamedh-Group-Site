// List files under images/, img/, css/, and js/ that no page or script references.
import { readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roots = ["images", "img", "css", "js"];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function sourceFiles() {
  const out = [];
  for (const path of walk(root)) {
    const rel = relative(root, path).replace(/\\/g, "/");
    if (rel.startsWith(".git/") || rel.includes("node_modules/")) continue;
    if (rel === "notes/audit.md") continue;
    if (/\.(html|css|js|mjs|py|xml|txt|svg)$/i.test(path)) out.push(path);
  }
  return out;
}

const sources = sourceFiles();
let corpus = "";
const prefixes = new Set();
for (const file of sources) {
  const text = readFileSync(file, "utf8");
  corpus += "\n" + text;
  for (const match of text.matchAll(/["'`]((?:images|img|css|js)\/[^"'`]*\/)["'`]/g)) prefixes.add(match[1]);
  if (file.endsWith(".css")) {
    for (const match of text.matchAll(/url\(([^)]+)\)/g)) {
      const raw = match[1].trim().replace(/^['"]|['"]$/g, "");
      if (!raw || raw.startsWith("data:") || raw.startsWith("http")) continue;
      const abs = resolve(dirname(file), raw.split("?")[0]).replace(/\\/g, "/");
      if (abs.startsWith(root.replace(/\\/g, "/"))) corpus += "\n" + abs.slice(root.length + 1);
    }
  }
}

const keepName = /favicon|apple-touch-icon|og-default|CNAME|robots\.txt|sitemap\.xml/i;
const unused = [];
const maybe = [];
for (const file of roots.flatMap((dir) => walk(join(root, dir)))) {
  const rel = relative(root, file).replace(/\\/g, "/");
  if (keepName.test(rel)) continue;
  const encoded = encodeURI(rel);
  const base = rel.split("/").pop();
  const encodedBase = encodeURI(base);
  const direct = corpus.includes(rel) || corpus.includes(encoded) || corpus.includes(rel.replace(/ /g, "%20"));
  if (direct) continue;
  const baseHit = corpus.includes(base) || corpus.includes(encodedBase);
  const dir = rel.slice(0, rel.lastIndexOf("/") + 1);
  const prefixHit = prefixes.has(dir) || corpus.includes(dir);
  if (baseHit && prefixHit) continue;
  const size = statSync(file).size;
  if (baseHit) maybe.push({ rel, size });
  else unused.push({ rel, size });
}

function report(title, rows) {
  const total = rows.reduce((sum, row) => sum + row.size, 0);
  console.log("\n" + title + " " + rows.length + " files " + total + " bytes");
  for (const row of rows.sort((a, b) => b.size - a.size)) console.log(row.size + "\t" + row.rel);
}
report("UNUSED", unused);
report("MAYBE", maybe);
console.log("\nprefixes", [...prefixes].join(" | "));

if (process.argv.includes("--delete")) {
  const extra = ["css/style.css", "css/ag-design.css"];
  let bytes = 0;
  for (const row of [...unused, ...maybe]) {
    rmSync(join(root, row.rel));
    bytes += row.size;
  }
  for (const rel of extra) {
    const path = join(root, rel);
    const size = statSync(path).size;
    rmSync(path);
    bytes += size;
    console.log("extra " + size + "\t" + rel);
  }
  console.log("deleted " + bytes + " bytes");
}
