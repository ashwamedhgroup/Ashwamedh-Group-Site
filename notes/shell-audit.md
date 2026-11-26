# Header and footer audit

Recorded before the shared shell. Screenshots are in `.responsive/before-shell/` (gitignored): each of home, plant catalogue, contact, Replace 1.5% A.S., Flytroler, and Orthorelif, at 390 and 1440, light and dark, top of page and footer.

## What each kind of page uses

| | Marketing pages (home, catalogues, contact) | Product pages (127 files under `products/`) |
|---|---|---|
| Markup source | `docs/partials/navbar.html` and `footer.html`, injected by `scripts/build.mjs` between `<!-- ag:navbar -->` and `<!-- ag:footer -->` | Hand-written in each file. No markers. |
| Header class | `header.site-nav#siteNav` | `header.site-nav#azNav` |
| Skip link | `a.ag-skip` → `#main`, text “Skip to content” | `a.az-skip` → `#product`, text “Skip to product” |
| Nav | Bootstrap `navbar navbar-expand-lg`. Named `<nav aria-label="Primary">`. | Same Bootstrap navbar, relative `../` links. |
| Dropdowns | About Us and Products. Toggles are `<a href="#">` with `data-bs-toggle="dropdown"`. | Same, but no theme button and no `{{active}}` tokens. Products dropdown is pre-marked active for the page’s catalogue. |
| Theme toggle | `#themeToggle`, `aria-label` “Switch to dark mode”, `localStorage` key `ag-theme`. Head script sets `data-theme` before paint. | Absent. No `data-theme` script, no `js/theme.js`. |
| Shop Now | `https://www.ashwamedhmart.com/products`, `rel="noopener noreferrer"`. | Same URL and `rel`. |
| Mobile | Bootstrap collapse under 992px. `js/nav.js` closes the panel after a real link click. | Same collapse. Hamburger is the Bootstrap icon, not the marketing SVG. Menu max-height uses a larger offset (`9.5rem`) than marketing pages. |
| Footer class | `footer.ag-footer` | `footer.az-footer` |
| Footer links | Quick links (About, Products→plant, Testimonials, Contact). Categories: Plant, Human, Animal. No All products link. | Same four quick links and three catalogues, with `../` prefixes. Copyright link is `href="#"`. |
| Subscribe form | FormSubmit `ashwamedhit01@gmail.com`, `data-ag-form`, field `whatsapp` (`#footer-whatsapp`), hidden `_captcha=false` and `_next=https://ashwamedhgroup.com/thankyou.html`. Validated by `js/motion.js`. | Same action, hidden fields, and `whatsapp` name, but `id="whatsapp"`, `type="text"`, no `data-ag-form`, no error message, no `required`. |
| Addresses and phone | Both Kopargaon addresses, `tel:+917768004545`, email `ashwamedhoffice@gmail.com`. | Same text and links. |
| Social | X, Facebook, YouTube, LinkedIn, inline SVG. | Same four URLs. |
| Fonts | Plus Jakarta Sans (UI) and Playfair Display (display headings). Preload + `display=swap`. | Poppins 600 for headings. Body is system-ui. Footer headings forced to Poppins. |
| CSS | `css/tokens.css`, `base.css`, `components.css`, `css/site-nav.css`. Footer rules live in `components.css` under `body.ag`. | `css/bootstrap.min.css`, `css/product-detail.css`, `css/site-nav.css`. Footer rules live in `product-detail.css` (`.az-footer`). Replace also overrides them in `css/pages/replace-1-5.css`. |
| JS | Bootstrap bundle, `js/theme.js`, `js/motion.js` (scroll compact + form check), `js/nav.js`. | Bootstrap bundle from the jsDelivr CDN, inline offset script looking for `#azNav`, Lucide, `js/nav.js`. No theme script. |
| Dark mode | Tokens remap colours. Nav logo gets a light plate. Theme icons swap. | No dark theme. `data-theme` does nothing to the product body. Nav keeps the light bar from `site-nav.css` (rules are not limited to `body.ag`). |
| Header height | Sticky. Marketing logo 64px from 992px, 52px default, 44px under 400px. Scroll class `.is-scrolled` shrinks the logo on `body.ag` only. | Same `site-nav.css` bar, but no theme button, so the row is shorter. Inline script writes `--az-nav` from `#azNav` height. Subnav (`#azSub` on Replace) sticks at `top: var(--az-nav)`. |
| Active state | Build writes `active` and `aria-current="page"` from the page file name. | Hard-coded: Products toggle and the matching catalogue item. |

## Rules and scripts that style the shell today

`css/site-nav.css` (shared, about 530 lines). Every rule is header chrome: `.site-nav`, `.site-nav-wrap`, `.site-logo`, `.site-shop`, `.site-theme`, `.navbar-toggler`, `.navbar-collapse`, `.nav-link`, `.site-menu`, `.dropdown-item`, focus rings, the 992px desktop row, the under-400px and short-landscape shrinks, safe-area padding, and the `body.ag` scroll-compact and dark-logo rules. Product pages load this file and also get the non-`body.ag` rules. The theme button rules are `body.ag` only, which is why product pages have no toggle styling even if the button were present.

`css/components.css`, footer block starting at `body.ag .ag-footer` (grid, type, contact rows, social, subscribe `.ag-sub`, error colour, focus). Also `.ag-contact` and `.ag-social` used only by that footer.

`css/product-detail.css`: `.az-nav` and `.az-navbar` (unused by current markup, which uses `.site-nav`), `.az-footer` through `.az-copy`, `.az-social`, `.az-subscribe`, the mobile sticky bar’s footer padding, and the shared look block `.az-page .site-nav` / `.az-page .az-footer` that forces system-ui and Poppins. `--az-nav` and `--az-offset` position the in-page subnav and sticky media.

`css/pages/replace-1-5.css`: `body.rp-page .site-nav` and `body.rp-page .az-footer` weight and heading font.

`js/nav.js`: closes the Bootstrap collapse after a link click below 992px.

`js/theme.js`: reads and writes `ag-theme`, updates `#themeToggle` label and `aria-pressed`.

`js/motion.js`: adds `.is-scrolled` on `#siteNav` after 40px, and validates `form[data-ag-form]`.

`scripts/build.mjs`: injects the partials into the 15 marketing pages only. Tokens `{{active:*}}` and `{{current:*}}`.

No leftover `css/style.css` is linked from these pages.

## Weight before the change (Flytroler, local files)

Local files a product page loads for the shell, measured before the change:

| File | Bytes |
|---|---|
| `css/bootstrap.min.css` | 168758 |
| `css/product-detail.css` | 33402 |
| `css/site-nav.css` | 13018 |
| `js/nav.js` | 969 |

Stylesheet total 215178 bytes, plus the Bootstrap 5.0.0 bundle from jsDelivr (not in the repo). `js/theme.js` is 2038 bytes and `js/motion.js` is 3818 bytes; product pages do not load them yet.
