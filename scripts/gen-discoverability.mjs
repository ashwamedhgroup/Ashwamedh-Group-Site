// Refresh the crawlable product lists between marker comments.
// Run from the repo root: node scripts/gen-discoverability.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { esc, loadGroups } from "./catalogue-index.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { groups } = loadGroups(root);

function replaceMarked(html, name, inner) {
  const pattern = new RegExp(`<!-- ag:${name} -->[\\s\\S]*?<!-- /ag:${name} -->`);
  if (!pattern.test(html)) return null;
  return html.replace(pattern, `<!-- ag:${name} -->\n${inner}\n<!-- /ag:${name} -->`);
}

function listHtml(items, prefix) {
  return items
    .map((item) => {
      const href = prefix + item.href.replace(/^products\//, "products/");
      return `        <li><a href="${esc(href)}">${esc(item.name)}</a></li>`;
    })
    .join("\n");
}

const catalogues = {
  "plant-health-products.html": groups[0],
  "human-health-products.html": groups[1],
  "animal-health-products.html": groups[2],
};

for (const [file, group] of Object.entries(catalogues)) {
  const path = join(root, file);
  let html = readFileSync(path, "utf8");
  if (!html.includes("<!-- ag:browse -->")) {
    const anchor = '<p class="cat-empty" id="empty" hidden>No products match your search.</p>';
    if (!html.includes(anchor)) throw new Error("No #empty anchor in " + file);
    html = html.replace(anchor, anchor + "\n<!-- ag:browse -->\n<!-- /ag:browse -->");
  }
  const block = `<details class="ag-browse">
      <summary>${esc(group.summary)}</summary>
      <ul>
${listHtml(group.items, "")}
      </ul>
    </details>`;
  const next = replaceMarked(html, "browse", block);
  writeFileSync(path, next);
  console.log("browse " + file + " " + group.items.length);
}

const homePath = join(root, "index.html");
let home = readFileSync(homePath, "utf8");
if (!home.includes("<!-- ag:catalogues -->")) {
  home = home.replace(
    "  </main>",
    `    <!-- ag:catalogues -->\n<!-- /ag:catalogues -->\n  </main>`
  );
}
const homeBlock = `<section class="ag-section product-links" aria-labelledby="catalogues-title">
      <div class="ag-wrap">
        <h2 id="catalogues-title">Browse products</h2>
        <ul>
          <li><a href="plant-health-products.html">Plant Health</a></li>
          <li><a href="human-health-products.html">Human Health</a></li>
          <li><a href="animal-health-products.html">Animal Health</a></li>
          <li><a href="all-products.html">All products</a></li>
        </ul>
      </div>
    </section>`;
writeFileSync(homePath, replaceMarked(home, "catalogues", homeBlock));
console.log("home catalogues");

const sections = groups
  .map((group) => {
    return `    <section aria-labelledby="all-${group.key}">
      <h2 id="all-${group.key}">${esc(group.label)}</h2>
      <ul>
${listHtml(group.items, "")}
      </ul>
    </section>`;
  })
  .join("\n");

const allPath = join(root, "all-products.html");
let all = "";
try {
  all = readFileSync(allPath, "utf8");
} catch {
  all = "";
}
if (!all.includes("<!-- ag:all-products -->")) {
  all = allProductsShell();
}
writeFileSync(allPath, replaceMarked(all, "all-products", sections));
console.log("all-products.html " + groups.reduce((n, group) => n + group.items.length, 0));

function allProductsShell() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>All Products | Ashwamedh Group</title>
  <meta name="description" content="Every Ashwamedh Group product page for plant health, human health, and animal health. Each name links to its detail page." />
  <link rel="icon" href="img/favicon.ico" sizes="any" />
  <link rel="icon" href="img/favicon.png" type="image/png" />
  <link rel="apple-touch-icon" href="img/apple-touch-icon.png" />
  <script>
    try {
      var savedTheme = localStorage.getItem("ag-theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
    } catch (e) {}
    document.documentElement.classList.add("js");
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2" />
  <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/playfairdisplay/v40/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYgA.woff2" />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link href="css/bootstrap.min.css" rel="stylesheet" />
  <link href="css/tokens.css" rel="stylesheet" />
  <link href="css/base.css" rel="stylesheet" />
  <link href="css/components.css" rel="stylesheet" />
  <link href="css/site-shell.css" rel="stylesheet" />
  <link href="css/pages/all-products.css" rel="stylesheet" />
</head>
<body class="ag page-all-products">
  <!-- ag:navbar -->
<!-- /ag:navbar -->
  <main id="main">
    <section class="ag-section">
      <div class="ag-wrap">
        <h1>All products</h1>
        <p class="lede">Plant health, human health, and animal health products from Ashwamedh Group. Each name links to its own page.</p>
        <!-- ag:all-products -->
<!-- /ag:all-products -->
      </div>
    </section>
  </main>
  <!-- ag:footer -->
<!-- /ag:footer -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.0/dist/js/bootstrap.bundle.min.js" defer></script>
  <script src="js/theme.js" defer></script>
  <script src="js/motion.js" defer></script>
</body>
</html>
`;
}
