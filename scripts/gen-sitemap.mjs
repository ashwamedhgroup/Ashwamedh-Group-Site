// Regenerate sitemap.xml from the marketing pages and the 127 product pages.
// Run from the repo root: node scripts/gen-sitemap.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING, ORIGIN, esc, lastmod, loadGroups } from "./catalogue-index.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { groups } = loadGroups(root);

const urls = [];
for (const [file, loc] of MARKETING) {
  urls.push({
    loc: ORIGIN + "/" + loc,
    lastmod: lastmod(join(root, file)),
  });
}

for (const group of groups) {
  for (const item of group.items) {
    const html = readFileSync(join(root, item.file), "utf8");
    const image = (html.match(/property="og:image" content="([^"]+)"/) || [])[1] || "";
    urls.push({
      loc: ORIGIN + "/" + item.file,
      lastmod: lastmod(join(root, item.file)),
      image,
    });
  }
}

const body = urls
  .map((url) => {
    const image = url.image
      ? `\n    <image:image>\n      <image:loc>${esc(url.image)}</image:loc>\n    </image:image>`
      : "";
    return `  <url>\n    <loc>${esc(url.loc)}</loc>\n    <lastmod>${url.lastmod}</lastmod>${image}\n  </url>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`;

for (const sitemapPath of [join(root, "sitemap.xml"), join(root, "public", "sitemap.xml")]) {
  mkdirSync(dirname(sitemapPath), { recursive: true });
  if (!existsSync(sitemapPath) || readFileSync(sitemapPath, "utf8") !== xml) {
    writeFileSync(sitemapPath, xml);
  }
}
const products = urls.filter((url) => url.loc.includes("/products/")).length;
console.log("sitemap.xml " + urls.length + " urls, " + products + " products");
