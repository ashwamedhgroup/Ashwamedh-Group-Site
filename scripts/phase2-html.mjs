// Product-page performance edits: drop legacy CSS and Font Awesome, pin Lucide,
// and give images width, height, and loading hints.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ICONS = {
  "fab fa-twitter": '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M14.7 10.3 22 2h-1.7l-6.3 7.2L8.8 2H2l7.7 11.1L2 22h1.7l6.8-7.8L15.2 22H22l-7.3-11.7Zm-2.4 2.8-.8-1.1L4.3 3.3h2.7l5 7.2.8 1.1 6.6 9.4h-2.7l-5.4-7.9Z"/></svg>',
  "fab fa-facebook-f": '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1Z"/></svg>',
  "fab fa-youtube": '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6ZM9.8 15.5v-6.6l6.2 3.3-6.2 3.3Z"/></svg>',
  "fab fa-linkedin-in": '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M5.7 8.7H2.9V21h2.8V8.7ZM4.3 3C3.2 3 2.4 3.8 2.4 4.8S3.2 6.6 4.3 6.6 6.2 5.8 6.2 4.8 5.4 3 4.3 3ZM21 21h-2.8v-6.2c0-1.8-.8-2.4-1.8-2.4s-2 .9-2 2.5V21H11.6V8.7h2.7v1.7c.5-.9 1.7-1.9 3.5-1.9 2.3 0 4.2 1.5 4.2 4.8V21Z"/></svg>',
};

function imageSize(path) {
  const buf = readFileSync(path);
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const length = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) };
      }
      offset += 2 + length;
    }
  }
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      return {
        width: 1 + buf.readUIntLE(24, 3),
        height: 1 + buf.readUIntLE(27, 3),
      };
    }
    if (chunk === "VP8 ") {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === "VP8L") {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  throw new Error("Unknown image " + path);
}

function setAttr(tag, name, value) {
  const re = new RegExp(`\\s${name}="[^"]*"`);
  if (re.test(tag)) return tag.replace(re, ` ${name}="${value}"`);
  return tag.replace(/\s*\/?>$/, ` ${name}="${value}"$&`);
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      walk(path, out);
    } else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}

let icons = 0;
let sized = 0;
let missed = 0;
for (const file of walk(root)) {
  if (file.includes(join("docs", "partials"))) continue;
  let html = readFileSync(file, "utf8");
  const before = html;
  const product = file.includes(join("products", ""));
  if (product) {
    html = html.replace(/\s*<!-- Font Awesome is retained only for the social brand logos in the footer\. -->\s*/g, "\n");
    html = html.replace(/\s*<link href="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/5\.10\.0\/css\/all\.min\.css" rel="stylesheet" \/>\s*/g, "\n");
    html = html.replace(/\s*<link href="\.\.\/css\/style\.css" rel="stylesheet" \/>\s*/g, "\n");
    html = html.replace(/https:\/\/unpkg\.com\/lucide@latest/g, "../js/vendor/lucide-1.81.0.min.js");
    html = html.replace(/<i class="(fab fa-[^"]+)" aria-hidden="true"><\/i>/g, (full, cls) => {
      if (!ICONS[cls]) return full;
      icons += 1;
      return ICONS[cls];
    });
  }
  const mainAt = html.indexOf("<main");
  let heroTaken = false;
  html = html.replace(/<img\b[^>]*>/gi, (tag, offset) => {
    const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
    if (!src || /^(?:https?:|data:)/.test(src)) return tag;
    const abs = resolve(dirname(file), decodeURIComponent(src.split("?")[0]));
    const logo = /AshwamedhGroupLogo/i.test(src);
    let width;
    let height;
    try {
      const size = imageSize(abs);
      width = size.width;
      height = size.height;
    } catch {
      missed += 1;
      return tag;
    }
    if (logo) {
      width = 128;
      height = 128;
    }
    if (!/\swidth=/.test(tag) || !/\sheight=/.test(tag) || logo) sized += 1;
    tag = setAttr(tag, "width", width);
    tag = setAttr(tag, "height", height);
    const inMain = mainAt >= 0 && offset > mainAt;
    const hero = inMain && !logo && !heroTaken;
    if (hero) heroTaken = true;
    if (hero || /\sfetchpriority=/.test(tag)) {
      tag = setAttr(tag, "fetchpriority", "high");
      tag = setAttr(tag, "decoding", "async");
      tag = tag.replace(/\sloading="lazy"/, "");
    } else if (inMain || /\sloading=/.test(tag)) {
      tag = setAttr(tag, "loading", "lazy");
      tag = setAttr(tag, "decoding", "async");
    }
    return tag;
  });
  if (html !== before) writeFileSync(file, html);
}

console.log("social icons " + icons + ", image tags touched " + sized + ", unreadable " + missed);

const raster = [];
function addRaster(path) {
  if (!/\.(png|jpe?g)$/i.test(path)) return;
  const abs = join(root, path);
  try {
    const size = statSync(abs).size;
    if (size >= 80 * 1024) raster.push({ path, size });
  } catch {
    /* missing */
  }
}
for (const file of walk(root)) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/\ssrc="([^"]+\.(?:png|jpe?g))"/gi)) {
    const src = decodeURIComponent(match[1]);
    if (/^(?:https?:|data:)/.test(src)) continue;
    const rel = resolve(dirname(file), src).slice(root.length + 1).replace(/\\/g, "/");
    addRaster(rel);
  }
}
for (const dataFile of ["js/data/plant-health.js", "js/data/human-health.js", "js/data/animal-health.js"]) {
  const text = readFileSync(join(root, dataFile), "utf8");
  for (const match of text.matchAll(/images\/[^"']+\.(?:png|jpe?g)/gi)) addRaster(match[0]);
}
const unique = [...new Map(raster.map((item) => [item.path, item])).values()].sort((a, b) => b.size - a.size);
console.log("large rasters used by img or data: " + unique.length);
for (const item of unique) console.log(item.size + "\t" + item.path);
