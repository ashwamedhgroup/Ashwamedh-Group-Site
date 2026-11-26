# Ashwamedh Group — colors

Warm cream surfaces, a brighter leaf green, and saffron or coral as the small warm accents. Dark green is for the footer. About 60% cream and white, 30% green, 10% saffron and coral.

## How color is applied

Redesigned pages load `css/tokens.css`, then `css/base.css`, `css/components.css`, `css/site-nav.css`, and one file in `css/pages/`. Those pages are:

`index.html`, `about-company.html`, `leadership.html`, `nextGenLeadership.html`, `successStories.html`, `group-of-companies.html`, `company-profile.html`, `testimonials.html`, `contact-us.html`, `careers.html`, `human-health-products.html`, `animal-health-products.html`, `plant-health-products.html`, `thankyou.html`.

The 62 files in `products/` do not load `tokens.css`. They use `css/bootstrap.min.css`, `css/style.css`, `css/product-detail.css`, and `css/site-nav.css`. Their browser theme color is `#1b8049`.

`css/ag-design.css` repeats this palette as a reference. No page loads it.

Light is the default. Dark applies when `data-theme="dark"` is set, or when the system prefers dark and the visitor has not chosen light. Tokens that are not listed under dark stay the same in both themes. `--ag-green-900` stays `#1a5c3a` in both, so white text on the footer still reads.

## Light theme tokens

Defined on `:root` in `css/tokens.css`.

### Greens

| Token | Hex | Use |
|---|---|---|
| `--ag-green-900` | `#1a5c3a` | Footer only, plus the home dark card and closing panel. White on this is 7.97:1. |
| `--ag-green-800` | `#14663a` | Hover on primary buttons. White on this is 7.02:1. |
| `--ag-green-700` | `#1b8049` | Primary brand green. Buttons, links, focus ring. White on this is 4.96:1. |
| `--ag-green-500` | `#4cb36e` | Mid green for rules and product focus rings. |
| `--ag-green-100` | `#d7edcf` | Soft green fill and borders. |
| `--ag-green-50` | `#e9f5e3` | Lightest green tint. |
| `--ag-leaf` | `#a8d63f` | Decorative lime. Never for text or buttons. Product footer icons use it on `#1a5c3a` (4.69:1). |
| `--ag-on-primary` | `#ffffff` | Text and icons on a primary green fill. |

### Saffron, terracotta, coral, categories

| Token | Hex | Use |
|---|---|---|
| `--ag-earth-400` | `#f6a623` | Saffron. Fills, badges, rules. Text on it is `#3a2200` (7.38:1). Do not set this as text on cream (1.94:1). |
| `--ag-earth-100` | `#fff1d6` | Pale saffron wash. Home hero base, coming-soon badge fill. |
| `--ag-earth-600` | `#b84a22` | Terracotta. Role labels and the animal accent. White on this is 5.20:1. |
| `--ag-on-earth` | `#3a2200` | Dark brown text on saffron. |
| `--ag-coral` | `#ff7a59` | Small highlight only. Home stat underline. Never body text. On cream it is 2.30:1. |
| `--ag-plant` | `#3c7f17` | Plant Health accent. White on this is 4.95:1. |
| `--ag-human` | `#0b7699` | Human Health accent. White on this is 5.17:1. |
| `--ag-animal` | `#b84a22` | Animal Health accent. Same hex as `--ag-earth-600`. |

### Surfaces and text

| Token | Hex | Use |
|---|---|---|
| `--ag-bg` | `#fdfaf3` | Page background. |
| `--ag-surface` | `#ffffff` | Cards, navbar surface, inputs. |
| `--ag-surface-2` | `#f5f3e7` | Alternate section bands. |
| `--ag-ink` | `#23302a` | Headings and body text. 13.19:1 on `--ag-bg`. |
| `--ag-muted` | `#5f6b62` | Secondary text. 5.35:1 on `--ag-bg`. |
| `--ag-line` | `#e9e4d6` | Borders and dividers. |

### Status

| Token | Hex | Use |
|---|---|---|
| `--ag-danger` | `#c2331f` | Form errors. |
| `--ag-danger-soft` | `#fdece8` | Error field background. |

Light shadows are `rgba(26, 92, 58, …)`, which is `#1a5c3a`.

## Dark theme overrides

Same token names. From `:root[data-theme="dark"]` and the `prefers-color-scheme: dark` block. `--ag-green-900` is not overridden.

| Token | Hex | Use |
|---|---|---|
| `--ag-bg` | `#17201b` | Page background. |
| `--ag-surface` | `#1f2b24` | Cards and navbar. |
| `--ag-surface-2` | `#263329` | Alternate bands. |
| `--ag-ink` | `#f1efe6` | Headings and body. 14.48:1 on `--ag-bg`. |
| `--ag-muted` | `#b3bdb4` | Secondary text. 8.62:1 on `--ag-bg`. |
| `--ag-line` | `#33443a` | Borders. |
| `--ag-green-700` | `#5fcf8b` | Primary green. Dark text `#08150e` on it is 9.60:1. White on it fails (1.95:1). |
| `--ag-green-800` | `#7fdca3` | Hover green. |
| `--ag-green-50` | `#1f3328` | Dark green tint. |
| `--ag-green-100` | `#28402f` | Slightly lighter dark green tint. |
| `--ag-on-primary` | `#08150e` | Near-black text on the light green buttons. |
| `--ag-earth-400` | `#ffc15e` | Saffron, lightened so it can be text on `#1a5c3a` (4.95:1). |
| `--ag-earth-600` | `#ff9f7a` | Terracotta, lightened. 8.33:1 on the dark background. |
| `--ag-earth-100` | `#3a2d16` | Dark saffron tint. |
| `--ag-plant` | `#9bd66a` | Plant accent. |
| `--ag-human` | `#7cc7e3` | Human accent. |
| `--ag-animal` | `#ff9f7a` | Animal accent. |

Dark shadows stay plain black.

## Shared components

`css/components.css` and `css/site-nav.css` read the tokens. Hard-coded extras:

| Hex | Where |
|---|---|
| `#fff1d6` / `#8a3a14` | Coming-soon badge. Fixed so dark mode does not wash it out. 6.98:1. |
| `#23302a` | Text in the white footer subscribe field. |
| `#ffffff` | Text on the green modal header, ghost buttons on dark bands, footer text. |
| `#ffd0c8` | Error text on the footer. 5.73:1 on `#1a5c3a`. |

The modal header and the catalogue modal head use `--ag-green-700`, not `--ag-green-900`. The footer stays `--ag-green-900`.

Navbar fallbacks, used only when tokens are missing: `#1b8049`, `#14663a`, `#23302a`, `#e9e4d6`, `#e9f5e3`, `#d7edcf`, `#ffffff`.

Catalogue accents:

| Page | Token | Light | Dark |
|---|---|---|---|
| Plant Health | `--ag-plant` | `#3c7f17` | `#9bd66a` |
| Human Health | `--ag-human` | `#0b7699` | `#7cc7e3` |
| Animal Health | `--ag-animal` | `#b84a22` | `#ff9f7a` |

Careers, contact, group of companies, success stories, and thank-you add no extra hex colors.

## Home — `css/pages/home.css`

The hero stays light in both themes. Text is locked to `#23302a` so dark mode does not turn it cream-on-cream.

| Hex | Where |
|---|---|
| `#fff1d6` | Hero base, under a cream photo scrim at about 70%. |
| `#fdfaf3` | Cream in that scrim. |
| `#23302a` | Hero heading and lead. |
| `#5f6b62` | Stat labels. |
| `#1b8049` | Explore products button, ghost-button border and text, stat numbers. |
| `#14663a` | Hover on that button and the ghost button. |
| `#ffffff` | Text on the Explore products button. |
| `#f6a623` | Eyebrow chip fill and border. Also the solid button on the closing panel. |
| `#3a2200` | Text on those saffron fills. |
| `#ffc15e` | Hover on the closing-panel button. Arrow color on the dark card (4.95:1 on `#1a5c3a`). |
| `#ff7a59` | Coral underline on the stat numbers. Not used as the number color. |
| `#1a5c3a` | Explore-products card and the closing panel. White text. |
| `#1b8049` | Ashwamedh Group monogram. |
| `#0b7699` | Ashwamedh Medicare monogram. |
| `#3c7f17` | Ashwamedh Agritech monogram. |
| `#b84a22` | Ashwamedh Agrochemicals monogram. |
| `#0f6e6a` | Herbal Research & Development Trust monogram. Unchanged. |
| `#8a3d55` | Ashwamedh Agro Mart monogram. Kept. |
| `#5b3fa6` | Ashwamedh Mart monogram. Unchanged. |

The hero glow is `rgba(246, 166, 35, 0.25)`.

## About, Leadership, Next Gen

The title bands are a soft gradient from `#1a5c3a` to `#14663a`, with white type.

| Hex | Where |
|---|---|
| `#ffc15e` | `--mint` and `--gold`. Pill text on the dark band. `#f6a623` on `#1a5c3a` is only 3.94:1, so the lighter saffron is the text color. |
| `#f6a623` | Chairman badge, first team role, portrait ring, timeline, quote bar. |
| `#3a2200` | Text on those saffron fills, including the founder button. |
| `#ffc15e` | Hover fill on the founder button. |
| `#1a5c3a` | Color behind the founder portrait before the photo loads. |

## Other redesigned pages

| Page | Color |
|---|---|
| Plant Health | Cream hero `#fdfaf3` with ink `#23302a`. The eyebrow is `#3a2200` with a saffron underline, because saffron text on cream is 1.81:1. Stat numbers stay `--ag-green-900`. |
| Testimonials | Video frame fallback is `--ag-green-700`. The play triangle is white. |
| Company profile | Caption scrim fades to `--ag-green-700`, with white type. |

## Product pages — `css/product-detail.css`

| Token | Hex |
|---|---|
| `--az-g1` | `#1b8049` |
| `--az-g1-dk` | `#14663a` |
| `--az-g2` | `#4cb36e` |
| `--az-bg` | `#fdfaf3` |
| `--az-card` | `#ffffff` |
| `--az-tx` | `#23302a` |
| `--az-tx2` | `#5f6b62` |
| `--az-bd` | `#e9e4d6` |
| `--az-tint` | `#e9f5e3` |
| `--az-tint2` | `#d7edcf` |

The product photo wash is `#fff8e8`, `#fff1d6`, `#f5f3e7`. The footer is `#1a5c3a`. Footer icons and the subscribe focus ring are `#a8d63f`. Button shadows are `rgba(27, 128, 73, 0.25)`.

`css/style.css` sets `--primary` to `#1b8049` and `--secondary` to `#f6a623`. The old blue `#007bff` is `#1b8049`, and its hover `#0056b3` is `#14663a`.

`css/bootstrap.min.css` sets `--bs-primary` to `#1b8049` and `--bs-secondary` to `#f6a623`, including the compiled copies of the old leaf green and orange.

## Contrast notes

These requested pairings pass AA (4.5:1) for body text:

| Pair | Ratio |
|---|---|
| White on `#1b8049` | 4.96:1 |
| White on `#1a5c3a` | 7.97:1 |
| `#3a2200` on `#f6a623` | 7.38:1 |
| `#3a2200` on `#ffc15e` | 9.26:1 |
| White on `#b84a22` | 5.20:1 |
| White on `#0b7699` | 5.17:1 |
| White on `#3c7f17` | 4.95:1 |
| `#23302a` on `#fdfaf3` | 13.19:1 |
| `#5f6b62` on `#fdfaf3` | 5.35:1 |
| `#f1efe6` on `#17201b` | 14.48:1 |
| `#b3bdb4` on `#17201b` | 8.62:1 |
| `#08150e` on `#5fcf8b` | 9.60:1 |

These fail as text, so they are fills or underlines only:

| Pair | Ratio | What we did |
|---|---|---|
| `#f6a623` on `#fdfaf3` or `#fff1d6` | 1.94:1 / 1.81:1 | Saffron is a chip or underline. Text on it is `#3a2200`. |
| `#f6a623` on `#1a5c3a` | 3.94:1 | Pill text uses `#ffc15e` (4.95:1) instead. |
| `#ff7a59` on cream or white | about 2.4:1 | Coral is the stat underline, not the digits. |
| White on `#5fcf8b` | 1.95:1 | Dark mode buttons use `#08150e`, not white. |
