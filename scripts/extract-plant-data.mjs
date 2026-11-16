import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("plant-health-products.html", "utf8");
if (!html.includes("const IMG=")) {
  console.error("Plant data is already in js/data/plant-health.js. This script only reads the old inline catalogue.");
  process.exit(1);
}
const dataChunk = html.slice(html.indexOf("const IMG="), html.indexOf("let cat="));
const pagesStart = html.indexOf("const PAGES=");
const pagesChunk = html.slice(pagesStart, html.indexOf("\n};", pagesStart) + 3);
const read = new Function(`${dataChunk}\n${pagesChunk}\nreturn {IMG,OLD,CATS,ACCENT,ICON,REQUEST,REQUEST_FULL,PAGES};`);
const data = read();
const products = data.CATS.reduce((sum, category) => sum + category.p.length, 0);
const solutions = data.CATS.reduce((sum, category) => sum + category.p.filter((row) => row[1] && String(row[1]).trim()).length, 0);
writeFileSync("js/data/plant-health.js", "window.AG_PLANT = " + JSON.stringify(data) + ";\n");
console.log(`${data.CATS.length} categories, ${products} products, ${solutions} with an active ingredient, ${Object.keys(data.PAGES).length} detail links`);
