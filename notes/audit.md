# Ashwamedh Group — site audit

Audited 26 November 2026 from the files in this repo. This replaces the earlier template audit. That note described the Selecao / BootstrapMade pages (`#88B44E`, Owl, Wow.js, eager YouTube iframes). Those pages have been rebuilt. Findings below are from the current HTML, CSS, and scripts. No Lighthouse run was taken, so there are no lab scores.

## What the site is now

Static HTML. No framework and no CMS. `node scripts/build.mjs` injects `docs/partials/navbar.html` and `footer.html` into the `<!-- ag:navbar -->` / `<!-- ag:footer -->` markers on the shared pages. Product detail pages do not use that injection. Each one carries its own header and footer.

| Set | Files | Count |
| --- | --- | --- |
| Marketing | `index.html`, about, leadership, next gen, success stories, group, company profile, testimonials, contact, careers, thank-you | 11 |
| Catalogues | `plant-health-products.html`, `human-health-products.html`, `animal-health-products.html` | 3 |
| Product detail | `products/*.html` | 127 |

The 127 detail pages are the plant products plus 28 human-health pages and 37 animal-health pages (Flytroler included). `products/contact.html` is the biopesticide named Contact, not the contact page.

Shop Now on the shared header is `https://www.ashwamedhmart.com/products`. Replace 1.5% A.S. Buy buttons go to `https://www.ashwamedhmart.com/product/27`. Other product Buy buttons still use the general shop URL.

## Two visual systems

The marketing pages and the three catalogues share `css/tokens.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--ag-green-700` | `#1b8049` | Primary actions, links |
| `--ag-green-800` / `--ag-green-900` | `#14663a` / `#1a5c3a` | Hero and dark bands |
| `--ag-earth-400` | `#f6a623` | Gold numbers and progress |
| Page `--mint` / `--gold` | `#ffc15e` | Hero pills and gold buttons |
| Text on gold | `#3a2200` | Never white |
| `--ag-bg` | `#fdfaf3` | Page background |
| Type | Plus Jakarta Sans, Playfair Display | UI and display |

Dark mode is a `data-theme` attribute, stored as `ag-theme`, with a header toggle. `--ag-leaf` (`#a8d63f`) is decorative only.

Product detail pages do not load `tokens.css`. They load `css/product-detail.css` (and Replace also loads `css/pages/replace-1-5.css`).

| Token on product pages | Value |
| --- | --- |
| Green | `#1B6B45`, dark `#145C38` |
| Page | `#F6F4EE` |
| Text | `#1C2B24`, muted `#6E7B73` |
| Titles | Poppins 600 |
| Body | Aptos, then generic sans-serif |

Aptos is a local Windows font. It is not on Google Fonts, so most visitors get the generic sans, not Aptos.

Testimonials was the last marketing page still on the old mint `#5ad6a4` and near-black hero `#0b3d26`. It now uses the same `#1a5c3a` / `#ffc15e` treatment as the other marketing heroes.

## SEO

### What is in place

- Every page has `lang="en"`, a viewport, a unique `<title>`, a meta description, and one `h1`.
- Favicons exist: `img/favicon.ico`, `img/favicon.png`, `img/apple-touch-icon.png`.
- All 127 product pages have a canonical on `https://ashwamedhgroup.com/...`, Open Graph (`og:type` = `product`, title, description, url, image), `theme-color`, and a `Product` JSON-LD block (name, description, image, brand, category; many also have `sku` and `Offer`).
- Testimonial films use a poster button (`data-yt`) and an accessible name. The YouTube player is created only after a click, so the page is not nine embeds.
- The contact map iframe has a title and `loading="lazy"`.

### What is missing

There is no `robots.txt` and no `sitemap.xml`. Nothing in the repo lists the 127 product URLs for a crawler.

The 11 marketing pages and the 3 catalogues have no canonical, no Open Graph, no Twitter cards, and no JSON-LD. The home title is only “Ashwamedh Group”. Several descriptions are short: thank-you is 41 characters, contact is 62, group and testimonials are 68. About 58 product descriptions are under 70 characters (human and animal blurbs copied straight from the catalogue).

Product links are not in the HTML of the home page or the catalogues. `js/pages/catalogue.js` writes each card, and the “View Details” href, after `js/data/*.js` loads. A crawler that does not run JavaScript never sees those URLs. There is no sitemap to compensate. Google often renders JS, but the product set is still harder to discover than it needs to be, and a non-JS crawler will not find it.

No page has Twitter card tags. Product pages also omit `og:site_name` and `og:locale`.

JSON-LD prices and the visible page do not always match. About 59 product pages still put `price` and `priceCurrency` on `Offer`. Replace 1.5% A.S. deliberately has no visible price and its offer has no price. Flytroler shows ₹925.00 and ₹1850.00 and also puts those prices in JSON-LD. Rich results can advertise a price the page does not show, or the reverse.

Catalogue copy is the only source for product text, including stored typos (“Prolyaps sympton”, “GutwellPPro”). Those strings are also the meta description and the JSON-LD description.

## Performance

Measured from file size, not from a network waterfall.

| File | Size | Where it loads |
| --- | --- | --- |
| `css/bootstrap.min.css` | 165 KB | Every page |
| `css/product-detail.css` | 32 KB | Every product page |
| `css/pages/home.css` | 29 KB | Home |
| `css/style.css` | 11 KB | Every product page |
| `js/data/animal-health.js` | 73 KB | Animal catalogue only |
| `js/data/human-health.js` | 45 KB | Human catalogue only |
| `js/data/plant-health.js` | 18 KB | Plant catalogue only |
| `js/pages/catalogue.js` | 11 KB | The three catalogues |

Marketing pages load Bootstrap CSS, tokens, base, components, the navbar, and one page stylesheet. Scripts are Bootstrap’s bundle from jsDelivr, `js/theme.js`, `js/motion.js`, and that page’s script. jQuery, Owl, Wow.js, Swiper, Isotope, and Nanogallery are gone from these pages. Fonts are Plus Jakarta Sans and Playfair Display with `display=swap`, and two woff2 files are preloaded.

Product pages are heavier than they look:

- Bootstrap CSS again, plus the old `css/style.css`, which the redesigned product layout does not need.
- The full Font Awesome 5.10 stylesheet, kept for the four social logos.
- `https://unpkg.com/lucide@latest` with no version pin, so the icon script can change or fail without a commit.
- Poppins 600 from Google Fonts. Body text then asks for Aptos, which other machines do not have.

Images on the marketing pages generally set `width` and `height`. Home and testimonial posters use `loading="lazy"`. The header logo is a 1254×1254 WebP on every page, displayed much smaller. Product pages are less consistent: 92 images there are missing a width or a height, so those pages can shift when the photo arrives. Some animal and human photos are still PNG rather than WebP.

The repo still holds originals the pages do not use. Examples over 500 KB: `images/products-photos/agri/Bio-Release Front Side1.png` (about 1.1 MB), `images/corosol/Kunal 01.jpg` (about 1.0 MB), `Replace Front Side.png`, and `images/testimonials/irewolede-PvwdlXqo85k-unsplash.jpg` (about 870 KB). If the host publishes the whole tree, those bytes are public even when no HTML points at them.

Testimonials no longer embeds nine players. Contact still embeds a Google Map. Careers embeds a Google Form at `min(1400px, 180vh)` and also links the same form in a new tab.

`css/pages/home.css` ends inside an unfinished rule. The reduced-motion block lists selectors and then a trailing comma with no declaration and no closing brace. Browsers drop that broken rule. The declarations above it in the same block still apply.

## Accessibility

- Marketing pages and catalogues have a “Skip to content” link, a named nav, and a theme button with an accessible name.
- Shop Now and external product links use `rel="noopener noreferrer"`.
- `prefers-reduced-motion` is handled on the marketing stylesheets, the navbar, components, and product pages. Motion also waits for `html.js`.
- Gold buttons use `#3a2200` text. Primary green buttons use white.
- Team photos on About Company use `alt=""`. The name is in the heading beside the photo, so the empty alt is acceptable, but eight people share two image files.
- Testimonial poster images use `alt=""` because the button carries the film name.
- Product images use a non-empty alt of the form “{name} product packaging”.
- The careers iframe and the map iframe have titles.
- Contact and the footer subscribe form mark fields `required`. `js/motion.js` validates `form[data-ag-form]` before submit.

## Forms and third parties

| Form | Where | Sends to |
| --- | --- | --- |
| Contact message | `contact-us.html` | `formsubmit.co/ashwamedhit01@gmail.com`, then `https://ashwamedhgroup.com/thankyou.html` |
| WhatsApp number | Footer subscribe | Same FormSubmit address and the same thank-you URL |
| Application | `careers.html` | Google Form `1FAIpQLSfIDceLlDinu50Wgm736zUxOuJvLseQiEvjASdWypMi-HDtlQ` |

The old contact-footer `_next` that pointed at `127.0.0.1:5500` is gone. Field names in use are `name`, `email`, `Subject`, `message`, and `whatsapp`.

Other origins a page can request: `fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr.net`, `cdnjs.cloudflare.com`, `unpkg.com`, `i.ytimg.com` and YouTube once a film is played, Google Maps, Google Forms, and `ashwamedhmart.com`.

## Open issues, in order

1. No sitemap and no `robots.txt`. Product URLs exist only after the catalogue script runs.
2. Marketing pages and catalogues have no canonical, Open Graph, or structured data. Home’s title is only the brand name.
3. Product JSON-LD still advertises prices on pages that do not show a price, except where the page itself shows one (Flytroler).
4. Product pages load Bootstrap, legacy `style.css`, all of Font Awesome, and an unpinned Lucide build. Body type depends on Aptos being installed.
5. Large unused JPEG and PNG masters sit in `images/`. The logo file is far larger than the header slot.
6. About 58 product meta descriptions are under 70 characters, and several repeat catalogue typos.
7. The reduced-motion rule at the end of `css/pages/home.css` is not closed.
8. Eight About Company portraits are two repeated files with empty alt text.

## What has to keep working

- Current file names and URLs, including the two Protek pages and the poultry/veterinary splits that share a product name.
- Shop Now, and the Replace Buy URL `https://www.ashwamedhmart.com/product/27`.
- FormSubmit actions, the field names above, and the production thank-you redirect.
- The careers Google Form URL and the Ashwamedh Agro Mart map.
- Catalogue contract: `#q`, `#chips`, `#list`, `#empty`, `#status`, and the card markup from `catalogue.js`. Products with `page` link to a detail page. Products with `buy` get Buy Now.
- Testimonial video ids and the click-to-play poster.
- Both addresses in the footer, and the WhatsApp number `+91 7768004545`.
- Visible prices on Flytroler (₹925.00 / ₹1850.00 and the shipping lines). Replace stays without a visible price.
