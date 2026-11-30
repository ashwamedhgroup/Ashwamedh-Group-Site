// Copy the public site into public/. Source pages stay in the repo root.
// Run from the repo root: node scripts/publish.mjs
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public");
const dirs = ["css", "js", "img", "images", "products"];
const named = ["robots.txt", "sitemap.xml", "CNAME", "favicon.ico", "favicon.png", "apple-touch-icon.png", "site.webmanifest", ".htaccess"];

rmSync(out, { recursive: true, force: true });
mkdirSync(out);

let copied = 0;
function copyFile(name) {
  const from = join(root, name);
  try {
    if (!statSync(from).isFile()) return;
  } catch {
    return;
  }
  cpSync(from, join(out, name));
  copied += 1;
}

for (const name of readdirSync(root)) {
  if (name.endsWith(".html")) copyFile(name);
}
for (const name of named) copyFile(name);
for (const dir of dirs) {
  cpSync(join(root, dir), join(out, dir), { recursive: true });
  copied += 1;
}

console.log("public/ " + copied + " html and asset entries");
