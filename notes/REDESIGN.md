# Ashwamedh Group site: UI redesign

Scope: every page except `products/*` (those use `css/product-detail.css`). Based on the UI note you attached; I had no access to the codebase, so selectors that come from the note (`.store-item`, `.team .member`, `.section-title`, `.page-header`, `.modal-*`) should be checked against real markup in Phase 0.

Assumed reading of the brief: the project is the **static marketing/catalogue website** (HTML + Bootstrap 5 + custom CSS, no framework). The POS/Django work is not covered here; tell me if you meant that.

## 1. Audit

| # | Problem | Evidence in current UI | Fix |
|---|---|---|---|
| 1 | Two unrelated visual systems | Template leaf green `#88B44E` + Playfair/Open Sans vs plant-health `#247A43`/`#14532D` + Plus Jakarta Sans; navbar is a third green (`#176B45`) | One token set, bridged into `--ph-*` and `--sn-*` |
| 2 | Three fonts in the template stack | Open Sans, Playfair, plus Jakarta for nav; Animate.css and Owl load on pages that don't use them | Two fonts: Plus Jakarta Sans (UI) + Playfair (display); drop unused CSS/JS |
| 3 | Contrast failures | Leaf green `#88B44E` text/buttons with light text (~2.4:1); 70% green wash with dark titles on Human/Animal Health banners; `#AAAAAA` italic bios; footer text forced dark on muted green | Primary moves to `#176B45` (6.5:1 with white); banner gradient with white title; bios use muted ink (6.2:1) |
| 4 | Weak hierarchy | "Founder/Chairman" labels are big green Playfair (`display-6`), same weight as page titles | Small tracked eyebrow style |
| 5 | Modal colour clash | `bg-info` header + `#007BFF` blue text in a green brand | Deep-green header, green labels |
| 6 | Touch usability | Footer social buttons 38px, modal close, Subscribe send button | Minimum 44px targets |
| 7 | Decorative carousel for 3 items | Owl carousel for 3 pillars, repeated on two pages | Static 3-card grid (less JS, better a11y) |
| 8 | Dead/duplicate code | Old navbar rules in `style.css`, commented testimonial carousel, missing `corousal.css`, empty `page-header-1` | Remove in cleanup phase |
| 9 | No dark mode, no reduced-motion on template pages | n/a | Added |
| 10 | Thank-you page is unstyled and has no nav | Standalone block | Give it the shared nav/footer |

## 2. Design system (implemented in `css/ag-design.css`)

**Colour** (contrast measured against white / the paired surface)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| green-900 | `#0B3D26` | Hero, footer | white 12.3:1 |
| green-800 | `#0F4F32` | Hover, modal header | n/a |
| **green-700 (primary)** | `#176B45` | Buttons, links, current nav | white 6.5:1 |
| green-100 / 50 | `#DCEBE1` / `#EBF3EE` | Tints, hover pills | primary on 50: 5.8:1 |
| earth-400 (turmeric) | `#E3A33C` | Accent buttons (dark text `#2A1A00`) | 7.7:1 |
| earth-600 | `#9A5510` | Accent text, eyebrows | 5.7:1 on white |
| ink / muted | `#17251D` / `#55655C` | Text | 15.9:1 / 6.2:1 |
| bg / surface / line | `#F7F9F6` / `#FFFFFF` / `#E5EBE6` | Page, cards, borders | n/a |
| Dark mode | bg `#0E1511`, surface `#151F19`, ink `#E8EFEA`, primary `#4FB27F` | `[data-theme=dark]` or OS setting | text 15.8:1, primary 6.4:1 |

`#88B44E` stays as a decorative token only, never for text.

**Type** (Plus Jakarta Sans body/UI, Playfair Display h1–h3 only): xs 12, sm 14, md 16, lg 18, xl 20–24, 2xl 26–36, 3xl 32–52, 4xl 38–68 (fluid `clamp`). Line-height 1.6 body, 1.1–1.2 headings.

**Space** 4px base (4, 8, 12, 16, 24, 32, 48, 72, 96). **Radius** 8 / 12 / 20 / 28 / pill. **Shadow** three green-tinted levels. **Motion** 0.22s ease-out, reveal-on-scroll, all disabled under `prefers-reduced-motion`.

**Components:** buttons (primary, dark, outline, accent, light-on-dark), inputs/floating labels, cards (generic, store, team, pillar), badges, section title, page banner, hero + stat tiles, modal + spec table, toast, empty state, skeleton loader, footer, skip link, focus ring (`3px` surface gap + `2px` green ring).

## 3. Screen by screen

- **Home:** full-width dark-green hero (headline, two CTAs, 3 stat tiles, photo) replaces the 4-slide photo carousel as the first impression; the carousel photos move to a gallery strip or hero media. The three tinted paragraphs become three equal cards. Pillars become a 3-card grid with colour-coded eyebrows. *Why:* clear value proposition and a CTA above the fold; fewer scripts.
- **About / Leadership / Next Gen:** eyebrow-style roles, shadowed container kept (`.border-ex`, now softer), Next Gen panels re-coloured to tokens. Team cards get ringed round photos and non-italic bios.
- **Success Stories / Company Profile:** keep Swiper and lightbox; unify check-list colour to primary; brochure overlay uses green-900 instead of peach.
- **Group of Companies:** three blocks become `.ag-card` with a coloured top eyebrow per company.
- **Testimonials:** banner fixed to white title on gradient; YouTube embeds in rounded 16:9 cards with `loading="lazy"` (saves most of the page weight).
- **Contact / Careers:** same form styling, 48px fields, visible validation text; map and Google Form in rounded frames.
- **Human / Animal catalogues:** store cards with 16:10 images, coming-soon badge in earth tones, modal restyled (green header, zebra-free spec table, full-screen on phones).
- **Plant catalogue:** already closest to target; only token bridge (`body.ag.ph-page`) so it matches the rest, nothing structural.
- **Thank-you:** shared nav + footer, centered card, link back to Home.

## 4. Code

- `css/ag-design.css`: complete layer; all overrides scoped under `body.ag`.
- `preview-home.html`: working home-page preview (light/dark toggle, reveal animation).

Wiring on each page (add after `site-nav.css`, add class to `<body>`):

```html
<link rel="stylesheet" href="css/ag-design.css">
<body class="ag">
```

Also add `<a class="ag-skip" href="#main">Skip to content</a>` after `<body>` and `id="main"` on the content wrapper. Dark-mode toggle JS is in `preview-home.html`.

## 5. Rollout (lowest risk first)

0. **Back up / branch; screenshot every page at 375, 768, 1280** as the before-state. Confirm real class names match the note.
1. **Contact, Careers, Thank-you** (smallest pages, forms to sanity-check FormSubmit still posts).
2. **Testimonials, About Company, Leadership, Next Gen, Success Stories, Group of Companies, Company Profile.**
3. **Human and Animal catalogues** (check every "More Detail" modal opens and tables render).
4. **Plant catalogue** (token bridge only; confirm filters/search untouched).
5. **Home page** (largest layout change: hero + pillar grid; swap in real photos).
6. **Cleanup:** delete dead navbar rules from `style.css`, missing `corousal.css` link, commented carousel, unused Animate.css/Owl on pages that don't need them; add `loading="lazy"` and `width/height` to images.

Rollback at any step: remove `class="ag"` from that page's `<body>`.

## Known limits

- Built without your real HTML, so spacing of individual pages may need a pass once files are available.
- Product detail pages are untouched; they'll look different from the rest until they get the same treatment.
- Contrast figures were computed for the palette pairs above; per-page overlays on photos should be spot-checked.
