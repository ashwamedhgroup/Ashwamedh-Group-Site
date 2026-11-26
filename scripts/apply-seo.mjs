// One-pass SEO updates for product pages and marketing pages.
// Safe to re-run: it replaces existing tags instead of duplicating them.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ORIGIN } from "./catalogue-index.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OG_IMAGE = ORIGIN + "/img/apple-touch-icon.png";

const TYPOS = [
  ["Prolyaps sympton", "Prolapse symptom"],
  ["prolyaps sympton", "prolapse symptom"],
  ["GutwellPPro", "GutwellPro"],
  ["production,and", "production, and"],
  ["preventing loose dropping(?!s)", "preventing loose droppings"],
  ["Hyperthyroidsm", "Hyperthyroidism"],
];

function applyTypos(text) {
  let next = text;
  for (const [from, to] of TYPOS) next = next.replace(new RegExp(from, "g"), to);
  return next;
}

function walkHtml(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name);
    if (name.isDirectory()) {
      if (name.name === "node_modules" || name.name === ".git") continue;
      walkHtml(path, out);
    } else if (name.name.endsWith(".html") || name.name.endsWith(".js") || name.name.endsWith(".mjs")) {
      out.push(path);
    }
  }
  return out;
}

function textOf(html, re) {
  const match = html.match(re);
  return match ? match[1].trim() : "";
}

function stripTags(value) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function decode(value) {
  let out = String(value);
  for (let i = 0; i < 3; i += 1) {
    const next = out
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
    if (next === out) break;
    out = next;
  }
  return out;
}

function attr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function baseDescription(raw) {
  let text = decode(raw).replace(/\s+/g, " ").trim();
  text = text.replace(/ See details and where to buy\.?$/, "");
  text = text.replace(/^.+ is listed under .+ at Ashwamedh Group\. /, "");
  text = text.replace(/^.+, an? .+ product from Ashwamedh Group(?: in Kopargaon(?:, Maharashtra)?)?\. /, "");
  return text.trim();
}

function fitDescription(raw, name, category, group) {
  let text = baseDescription(raw);
  if (!text) text = name;
  if (!/[.!?]$/.test(text)) text += ".";
  if (text.length > 160) {
    const window = text.slice(0, 160);
    const sentence = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "));
    if (sentence >= 110) return text.slice(0, sentence + 1);
    let cut = text.slice(0, 157);
    const space = cut.lastIndexOf(" ");
    if (space > 110) cut = cut.slice(0, space);
    let out = cut.replace(/[,:;.\s]+$/, "") + ".";
    while (/\b(a|an|the|and|or|for|of|in|to|with|from|by|on)\.$/i.test(out) && out.length > 110) {
      out = out.replace(/\s+\S+\.$/, ".");
    }
    return out;
  }
  if (text.length >= 110) return text;
  const tail = " See details and where to buy.";
  if (text.length + tail.length >= 110) return text + tail;
  const label = group || category;
  const article = /^[aeiou]/i.test(label) ? "an" : "a";
  const prefixes = [
    name + " is in " + label + " at Ashwamedh Group in Kopargaon, Maharashtra. ",
    name + ", " + article + " " + label + " product from Ashwamedh Group. ",
    name + ", " + label + ", Ashwamedh Group, Kopargaon. ",
    name + ". ",
  ];
  for (const prefix of prefixes) {
    const out = (prefix + text + tail).replace(/\s+/g, " ").trim();
    if (out.length >= 110 && out.length <= 160) return out;
  }
  let out = (name + ", " + category + ", Ashwamedh Group, Kopargaon, Maharashtra. " + text + tail).replace(/\s+/g, " ").trim();
  if (out.length > 160) out = (name + ". " + text + tail).replace(/\s+/g, " ").trim();
  if (out.length < 110) out = out.replace(/ See details and where to buy\.$/, " Open this page for packing sizes. See details and where to buy.");
  if (out.length > 160) {
    const cut = out.slice(0, 157);
    const space = cut.lastIndexOf(" ");
    out = (space > 90 ? cut.slice(0, space) : cut).replace(/[,:;.\s]+$/, "") + ".";
  }
  return out;
}

function clipHint(hint, name) {
  const room = 70 - (name.length + " () | Ashwamedh Group".length);
  const clean = hint.replace(/[()]/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= room) return clean;
  const cut = clean.slice(0, room);
  const space = cut.lastIndexOf(" ");
  return (space > 8 ? cut.slice(0, space) : cut).trim();
}

function assignTitles(drafts) {
  const byName = new Map();
  for (const draft of drafts) {
    const list = byName.get(draft.h1) || [];
    list.push(draft);
    byName.set(draft.h1, list);
  }
  const used = new Set();
  for (const [name, list] of byName) {
    if (list.length === 1) {
      const full = name + " | " + list[0].range + " Health | Ashwamedh Group";
      const title = full.length <= 65 ? full : name + " | Ashwamedh Group";
      list[0].title = title;
      used.add(title);
      continue;
    }
    for (const draft of list) {
      const group = draft.group || draft.range;
      const lead = decode(draft.lead || "").split(".")[0].trim();
      const pack = decode(draft.pack || "").replace(/^Available in packing sizes /i, "").replace(/\.$/, "");
      const groupUnique = list.filter((item) => (item.group || item.range) === group).length === 1;
      const leadUnique = lead && list.filter((item) => decode(item.lead || "").split(".")[0].trim() === lead).length === 1;
      const hint = groupUnique ? group : leadUnique ? lead : pack || lead || group;
      let title = name + " (" + clipHint(hint, name) + ") | Ashwamedh Group";
      if (used.has(title)) title = name + " (" + clipHint(group + ", " + (pack || lead), name) + ") | Ashwamedh Group";
      if (used.has(title)) throw new Error("Duplicate title: " + title);
      draft.title = title;
      used.add(title);
    }
  }
}

function setTag(html, re, replacement) {
  if (!re.test(html)) return html;
  return html.replace(re, replacement);
}

function upsertMeta(html, marker, tag) {
  if (html.includes(marker)) return html;
  return html.replace("</head>", tag + "\n</head>");
}

function jsonScript(obj) {
  return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, "\\u003c") + "</script>";
}

function storedDescription(file, html) {
  const rel = file.slice(root.length + 1).replace(/\\/g, "/");
  try {
    const old = execFileSync("git", ["show", "HEAD:" + rel], { encoding: "utf8", cwd: root });
    const raw = (old.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    if (raw) return applyTypos(decode(raw));
  } catch {
    /* untracked page */
  }
  return applyTypos(decode(textOf(html, /<meta name="description" content="([^"]*)"/)));
}

function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
}

function updateProduct(path) {
  let html = readFileSync(path, "utf8");
  const h1 = decode(stripTags(textOf(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));
  const crumb = textOf(html, /<a href="\.\.\/([a-z-]+)\.html">([^<]+)<\/a><\/li><li><span/);
  const catalogue = (html.match(/<a href="\.\.\/(plant-health-products|human-health-products|animal-health-products)\.html">/) || [])[1];
  const range = catalogue === "human-health-products" ? "Human" : catalogue === "animal-health-products" ? "Animal" : "Plant";
  const badge = stripTags(textOf(html, /<span class="az-badge">([\s\S]*?)<\/span>/));
  const group = decode(badge.includes("·") ? badge.split("·").pop().trim() : badge);
  const lead = decode(stripTags(textOf(html, /<p class="az-lead">([\s\S]*?)<\/p>/)));
  const pack = decode(stripTags(textOf(html, /<p class="rp-sizes">([\s\S]*?)<\/p>/)));
  const category = decode(textOf(html, /"category":"([^"]+)"/)) || (range + " Health");
  const description = storedDescription(path, html);
  const canonical = textOf(html, /<link rel="canonical" href="([^"]+)"/);
  const image = decode(textOf(html, /property="og:image" content="([^"]+)"/));
  if (!h1 || !canonical) throw new Error("Missing h1 or canonical in " + path);
  return { html, h1, range, group, lead, pack, category, description, canonical, image, file: path };
}

const typoFiles = walkHtml(root).filter((path) => !path.includes(join("scripts", "apply-seo")));
let typoCount = 0;
for (const path of typoFiles) {
  const before = readFileSync(path, "utf8");
  const after = applyTypos(before);
  if (after !== before) {
    writeFileSync(path, after);
    typoCount += 1;
  }
}

const productDir = join(root, "products");
const files = readdirSync(productDir).filter((name) => name.endsWith(".html"));
const drafts = files.map((name) => updateProduct(join(productDir, name)));
const counts = new Map();
for (const draft of drafts) counts.set(draft.h1, (counts.get(draft.h1) || 0) + 1);

const badDesc = [];
assignTitles(drafts);
const titles = new Map(drafts.map((draft) => [draft.file, draft.title]));
for (const draft of drafts) {
  const title = draft.title;
  const description = fitDescription(draft.description, draft.h1, draft.category, draft.group);
  if (description.length < 110 || description.length > 160) badDesc.push(description.length + " " + draft.h1 + " :: " + description);

  let html = draft.html;
  const safeTitle = attr(title);
  const safeDesc = attr(description);
  html = setTag(html, /<title>[^<]*<\/title>/, "<title>" + safeTitle + "</title>");
  html = setTag(html, /<meta name="description" content="[^"]*"/, '<meta name="description" content="' + safeDesc + '"');
  html = setTag(html, /<meta property="og:title" content="[^"]*"/, '<meta property="og:title" content="' + safeTitle + '"');
  html = setTag(html, /<meta property="og:description" content="[^"]*"/, '<meta property="og:description" content="' + safeDesc + '"');

  const keepPrice = /₹/.test(visibleText(html));
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (full, raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return full; }
    if (data["@type"] !== "Product") return full;
    data.url = draft.canonical;
    data.description = description;
    if (data.offers) {
      const list = Array.isArray(data.offers) ? data.offers : [data.offers];
      const next = list.map((offer) => {
        const copy = { ...offer };
        if (!keepPrice) {
          delete copy.price;
          delete copy.priceCurrency;
        }
        return copy;
      }).filter((offer) => Object.keys(offer).some((key) => key !== "@type"));
      if (!next.length) delete data.offers;
      else data.offers = Array.isArray(data.offers) ? next : next[0];
    }
    return jsonScript(data);
  });

  if (!html.includes('"@type":"BreadcrumbList"') && !html.includes('"@type": "BreadcrumbList"')) {
    const crumbs = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN + "/" },
        { "@type": "ListItem", position: 2, name: draft.range + " Health", item: ORIGIN + "/" + (draft.range === "Human" ? "human" : draft.range === "Animal" ? "animal" : "plant") + "-health-products.html" },
        { "@type": "ListItem", position: 3, name: draft.h1, item: draft.canonical },
      ],
    };
    html = html.replace("</head>", jsonScript(crumbs) + "\n</head>");
  }

  html = upsertMeta(html, 'property="og:site_name"', '<meta property="og:site_name" content="Ashwamedh Group" />');
  html = upsertMeta(html, 'property="og:locale"', '<meta property="og:locale" content="en_IN" />');
  if (html.includes('name="twitter:title"')) {
    html = setTag(html, /<meta name="twitter:title" content="[^"]*"/, '<meta name="twitter:title" content="' + safeTitle + '"');
    html = setTag(html, /<meta name="twitter:description" content="[^"]*"/, '<meta name="twitter:description" content="' + safeDesc + '"');
  } else {
    html = upsertMeta(html, 'name="twitter:card"', '<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="' + safeTitle + '" />\n<meta name="twitter:description" content="' + safeDesc + '" />\n<meta name="twitter:image" content="' + attr(draft.image) + '" />');
  }
  writeFileSync(draft.file, html);
}

if (badDesc.length) {
  console.log("descriptions outside 110-160:\n" + badDesc.join("\n"));
  throw new Error(badDesc.length + " product descriptions out of range");
}
console.log("products " + drafts.length + " titles " + titles.size + " typo files " + typoCount);

const pages = {
  "index.html": {
    title: "Ashwamedh Group | Plant, Human & Animal Health Products",
    description: "Ashwamedh Group works across plant health, animal health, and human health from Kopargaon, Maharashtra. Browse the catalogues or watch client films.",
    path: "",
    type: "home",
    crumb: "Home",
  },
  "about-company.html": {
    description: "Dr. Dnyaneshwar Waghchoure, founder and chairman of Ashwamedh Group, and the team behind plant, animal, and human health.",
    path: "about-company.html",
    crumb: "About Company",
  },
  "leadership.html": {
    description: "Roles, awards, and biography of Dr. Dnyaneshwar R Waghchoure, chairman of Ashwamedh Group in Kopargaon, Maharashtra.",
    path: "leadership.html",
    crumb: "Leadership",
  },
  "nextGenLeadership.html": {
    description: "Samarth Waghchoure, managing director of Ashwamedh Agro Chemicals and Aubizo, and next-generation leadership at Ashwamedh Group in Kopargaon.",
    path: "nextGenLeadership.html",
    crumb: "Next Gen Leadership",
  },
  "successStories.html": {
    description: "How Ashwamedh grew from its first agricultural work in 1999 to biofertilizers, a nematode laboratory, and the Ashwamedh Group in Kopargaon.",
    path: "successStories.html",
    crumb: "Success Stories",
  },
  "group-of-companies.html": {
    description: "Ashwamedh Agritech, Ashwamedh Agrochemicals, and Ashwamedh Medicare are the companies in the Ashwamedh Group, across plant, human, and animal health.",
    path: "group-of-companies.html",
    crumb: "Group of Companies",
  },
  "company-profile.html": {
    description: "Ashwamedh company profile: organic cultivation, inputs, and microbial products developed since 1999 in Kopargaon, Maharashtra.",
    path: "company-profile.html",
    crumb: "Company Profile",
  },
  "testimonials.html": {
    description: "What clients say about Ashwamedh Group products, in their own films, including plant-health crops and animal-health treatments.",
    path: "testimonials.html",
    crumb: "Testimonials",
  },
  "contact-us.html": {
    description: "Write to Ashwamedh Group at MIDC Industrial Estate, Kopargaon, or call +91 7768004545. An alternative shop is in Gokul Complex.",
    path: "contact-us.html",
    type: "contact",
    crumb: "Contact",
  },
  "careers.html": {
    description: "Apply to Ashwamedh Group in agriculture, biotechnology, health sciences, or technology. The application form is on this page.",
    path: "careers.html",
    crumb: "Careers",
  },
  "all-products.html": {
    description: "Every Ashwamedh Group product page for plant health, human health, and animal health. Each name links to its detail page.",
    path: "all-products.html",
    crumb: "All products",
  },
  "plant-health-products.html": {
    description: "Biopesticides, biofertilizers, micronutrients, and biostimulants from Ashwamedh Group in Kopargaon. Open a product for details and where to buy.",
    path: "plant-health-products.html",
    type: "collection",
    crumb: "Plant Health",
  },
  "human-health-products.html": {
    description: "Medicated lozenges and Ayurvedic medicines from Ashwamedh Group in Kopargaon. Open a product page for details and where to buy.",
    path: "human-health-products.html",
    type: "collection",
    crumb: "Human Health",
  },
  "animal-health-products.html": {
    description: "Poultry and veterinary products from Ashwamedh Group in Kopargaon. Open a product page for details and where to buy.",
    path: "animal-health-products.html",
    type: "collection",
    crumb: "Animal Health",
  },
  "thankyou.html": {
    title: "Thank You — Ashwamedh Group",
    description: "Thank you for contacting Ashwamedh Group in Kopargaon. You can call +91 7768004545 or return to the plant, human, and animal health catalogues.",
    noindex: true,
  },
};

function crumbs(name, url) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: ORIGIN + "/" },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
}

function graphFor(page, url, title, description) {
  if (page.type === "home") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          name: "Ashwamedh Group",
          url: ORIGIN + "/",
          logo: OG_IMAGE,
          contactPoint: {
            "@type": "ContactPoint",
            telephone: "+91-7768004545",
            contactType: "customer service",
          },
        },
        {
          "@type": "WebSite",
          name: "Ashwamedh Group",
          url: ORIGIN + "/",
          description,
        },
      ],
    };
  }
  if (page.type === "collection") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", name: page.crumb, url, description, isPartOf: { "@type": "WebSite", name: "Ashwamedh Group", url: ORIGIN + "/" } },
        crumbs(page.crumb, url),
      ],
    };
  }
  if (page.type === "contact") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "ContactPage", name: page.crumb, url, description },
        crumbs(page.crumb, url),
      ],
    };
  }
  return crumbs(page.crumb, url);
}

const shortPages = Object.entries(pages).filter(([, page]) => page.description.length < 110 || page.description.length > 160);
if (shortPages.length) {
  throw new Error(shortPages.map(([file, page]) => file + " " + page.description.length).join(", "));
}

for (const [file, page] of Object.entries(pages)) {
  const path = join(root, file);
  let html = readFileSync(path, "utf8");
  const title = page.title || textOf(html, /<title>([^<]*)<\/title>/);
  const description = page.description;
  const safeTitle = title.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const safeDesc = description.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  if (page.title) html = setTag(html, /<title>[^<]*<\/title>/, "<title>" + safeTitle + "</title>");
  html = setTag(html, /<meta name="description" content="[^"]*"/, '<meta name="description" content="' + safeDesc + '"');
  if (page.noindex) {
    html = upsertMeta(html, 'name="robots"', '<meta name="robots" content="noindex,follow" />');
    writeFileSync(path, html);
    continue;
  }
  const url = ORIGIN + "/" + page.path;
  if (html.includes('rel="canonical"')) {
    html = setTag(html, /<meta property="og:title" content="[^"]*"/, '<meta property="og:title" content="' + safeTitle + '"');
    html = setTag(html, /<meta property="og:description" content="[^"]*"/, '<meta property="og:description" content="' + safeDesc + '"');
    html = setTag(html, /<meta name="twitter:title" content="[^"]*"/, '<meta name="twitter:title" content="' + safeTitle + '"');
    html = setTag(html, /<meta name="twitter:description" content="[^"]*"/, '<meta name="twitter:description" content="' + safeDesc + '"');
    writeFileSync(path, html);
    continue;
  }
  const block = [
    '<link rel="canonical" href="' + url + '" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Ashwamedh Group" />',
    '<meta property="og:locale" content="en_IN" />',
    '<meta property="og:title" content="' + safeTitle + '" />',
    '<meta property="og:description" content="' + safeDesc + '" />',
    '<meta property="og:url" content="' + url + '" />',
    '<meta property="og:image" content="' + OG_IMAGE + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + safeTitle + '" />',
    '<meta name="twitter:description" content="' + safeDesc + '" />',
    '<meta name="twitter:image" content="' + OG_IMAGE + '" />',
    jsonScript(graphFor(page, url, title, description)),
  ].join("\n");
  if (html.includes('rel="canonical"')) {
    writeFileSync(path, html);
    continue;
  }
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, (tag) => tag + "\n  " + block);
  writeFileSync(path, html);
}
console.log("marketing pages updated");
