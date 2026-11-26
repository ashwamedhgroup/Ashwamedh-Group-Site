// Compare extracted human and animal catalogue data with the text
// captured from the previous HTML. Run: node scripts/check-catalogue.mjs
import { readFileSync } from "node:fs";

const baseline = JSON.parse(readFileSync("notes/catalogue-baseline.json", "utf8"));

function load(file) {
  const source = readFileSync(file, "utf8").replace(/^window\.AG_CATALOGUE\s*=\s*/, "").replace(/;\s*$/, "");
  return JSON.parse(source);
}

function line(product) {
  const card = product.soon ? product.name + "Coming Soon" : product.name;
  const parts = [card, product.blurb, product.modalTitle];
  for (const section of product.sections) {
    if (section.label) parts.push(section.label);
    if (section.type === "list") parts.push(...section.items);
    else if (section.type === "tables") {
      for (const table of section.tables) {
        if (table.caption) parts.push(table.caption);
        for (const row of table.rows) parts.push(...row);
      }
    } else if (section.text) parts.push(section.text);
  }
  return parts.filter(Boolean).join(" | ");
}

let failed = 0;
for (const key of ["human", "animal"]) {
  const data = load(`js/data/${key}-health.js`);
  const lines = [];
  for (const group of data.groups) {
    for (const product of group.products) lines.push(line(product));
  }
  const previous = baseline[key];
  console.log(`${key}: data ${lines.length}, previous HTML ${previous.length}`);
  const count = Math.max(lines.length, previous.length);
  for (let index = 0; index < count; index += 1) {
    if (lines[index] !== previous[index]) {
      failed += 1;
      console.log(`  difference at ${index + 1}`);
      console.log("  data: " + (lines[index] || "").slice(0, 220));
      console.log("  html: " + (previous[index] || "").slice(0, 220));
    }
  }
}

if (failed) {
  console.log(failed + " product(s) do not match the previous HTML.");
  process.exit(1);
}
console.log("Catalogue wording matches the previous HTML.");
