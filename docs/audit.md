# Ashwamedh Group — UI audit

Scope: the 14 marketing pages (home through thank-you). `products/` and `css/product-detail.css` were not audited for redesign. No pages were edited.

`css/ag-design.css` and `REDESIGN.md` are not in the repo. The closest existing note is `Ashwamedh_Site_UI.md`. This audit is from the live HTML, CSS, and scripts.

## Two visual systems

The site is one navbar and two unrelated looks.

| System | Pages | Type | Primary colour |
| --- | --- | --- | --- |
| Selecao / agriculture template | Home, about family, testimonials, contact, careers, human health, animal health | Open Sans + Playfair Display | `#88B44E` (Bootstrap `--bs-primary` and `css/style.css --primary`) |
| Plant-health catalogue | `plant-health-products.html` only | Plus Jakarta Sans | `#247A43`, hero/footer `#14532D` |
| Shared navbar | Every page except thank-you | Plus Jakarta Sans | `#176B45` |

A fourth green, Bootstrap success `#198754`, is used for small labels (“Leadership”, “Success stories”) and the Next Gen panels. Secondary `#FB9F38` is in the Bootstrap build and is barely used. Company Profile adds a fifth accent, peach `#FD9F5B` / `#EF6603`, from the Selecao portfolio template.

`#88B44E` is a light leaf green. White or `#F5F8F2` on it is about **2.4:1**, under WCAG AA. That is the button, banner, and link colour for the template pages. The navbar green `#176B45` with white text does pass.

## Pages and what they actually contain

| Page | File | Live UI | Scripts that do work |
| --- | --- | --- | --- |
| Home | `index.html` | Bootstrap carousel of 4 photos (no headline). Four pastel text blocks and a fixed 331×400 photo grid. Owl carousel of the 3 pillars, each card pasted twice (6 slides). Shared footer. | Bootstrap carousel. Owl via `js/main.js`. Wow.js. |
| About Company | `about-company.html` | Portrait, role list, “Read More” to leadership, 12 `.team .member` cards (several reuse the same photo), then the same 6-slide pillar carousel. | Owl, Wow.js. |
| Leadership | `leadership.html` | No banner. One `.border-ex` article: banner photo, role/award column, biography. | Wow.js only. Owl is loaded and finds nothing. |
| Next Gen Leadership | `nextGenLeadership.html` | Same article shell. Page `<style>` for highlight, role, international, and vision panels. | Wow.js only. |
| Success Stories | `successStories.html` | Swiper of 5 photos in a 3px gray frame, then a checked history list. | Swiper. Wow.js. |
| Group of Companies | `group-of-companies.html` | Three company blocks, 25 default Bootstrap cards. | Wow.js only. |
| Company Profile | `company-profile.html` | 3 brochure images with GLightbox. Long checked article. | GLightbox, Isotope (no filter UI), AOS. Swiper is constructed for a slider that is not in the page. |
| Testimonials | `testimonials.html` | Green photo banner, then 9 eager YouTube iframes (315px). The Owl quote carousel is commented out. | Wow.js. Owl finds nothing. |
| Contact | `contact-us.html` | Full-bleed photo, floating-label FormSubmit form (name, email, subject, message), 16:9 Google Map. | Wow.js. |
| Careers | `careers.html` | Title and one paragraph. Google Form iframe fixed at 2400px tall. | Wow.js. `js/main.js` then calls `.owlCarousel()` and throws, because Owl’s script is not on this page. |
| Human Health | `human-health-products.html` | Green banner. 28 `.store-item` cards and 28 Bootstrap modals. Groups: Medicated Lozenges, Ayurvedic Medicines. Two “Coming Soon” badges (Coufex Orange, Coufex Ginger). | Modals only. No search. |
| Animal Health | `animal-health-products.html` | Same card/modal pattern. 36 products. Groups: Poultry Products, Veterinary Products. No coming-soon badges. | Modals only. No search. |
| Plant Health | `plant-health-products.html` | Data-driven catalogue: 9 categories, 63 products, search, category chips, one shared modal, skip link. Footer is a separate dark-green version. | Inline script at the bottom of the page. No jQuery. |
| Thank you | `thankyou.html` | Centered “Thank You!” only. No navbar, no footer, no site CSS. | None. |

Navbar markup is copied into all 13 pages that have one. The footer is copied the same way. There is no shared partial.

Shop Now is consistent: `https://www.ashwamedhmart.com/products`, new tab, `rel="noopener noreferrer"`.

## Forms

| Form | Where | Posts to | `_next` |
| --- | --- | --- | --- |
| Contact message | `contact-us.html` | `formsubmit.co/ashwamedhit01@gmail.com` | `https://ashwamedhgroup.com/thankyou.html` |
| WhatsApp subscribe | Footer of every template page, and the plant-health footer | same | Production thank-you URL, **except the contact page footer**, which points at `http://127.0.0.1:5500/Ashwamedh_Web_Project/thankyou.html` |
| Careers | Google Form iframe, not FormSubmit | Google | n/a |

Contact fields are not `required` and there is no inline validation. Phone and email in the template footer are plain text. The plant-health footer uses `tel:` and `mailto:`.

## Third-party libraries

Loaded on the template pages (home, about, leadership, next gen, success stories, group, testimonials, contact, human, animal), whether or not the page uses them:

- Google Fonts: Open Sans + Playfair Display, then a second request for Plus Jakarta Sans. Neither URL sets `display=swap`.
- Font Awesome 5.10 (full CSS) and Bootstrap Icons 1.4.
- Animate.css (`lib/animate`) and Wow.js.
- Owl Carousel CSS and, except Careers, Owl JS.
- jQuery 3.6.1, Bootstrap bundle 5.0.0 from jsDelivr.
- `lib/easing`, `lib/waypoints`.
- Custom `css/bootstrap.min.css` (`--bs-primary: #88B44E`, `--bs-dark: #252C30`, `--bs-light: #F5F8F2`).
- `css/style.css`, then `css/site-nav.css`.

Used for real:

- **Bootstrap 5**: grid, carousel (home only), modals (human, animal, plant), collapse navbar, floating labels (contact).
- **Owl Carousel**: home and about pillar sliders only. Three unique cards, duplicated so `loop: true` has something to scroll. `center: true`, 1 / 1 / 2 / 3 items.
- **Wow.js + Animate.css**: `wow fadeIn` / `fadeInUp` / `slideInDown` on template sections. Wow hides content until it runs.
- **Swiper 11** (CDN): Success Stories, 5 slides. Also loaded by Company Profile for a `.portfolio-details-slider` that does not exist.
- **GLightbox**: Company Profile, 3 brochure scans.
- **AOS**: one `data-aos="fade-up"` on the Company Profile grid. The page also loads Animate.css twice.
- **Isotope**: initialised on `.portfolio-container`. There is no `#portfolio-flters` list, so the filter UI in the CSS never appears.
- **Nanogallery2**: CSS and JS in the Success Stories `<head>`, plus a second jQuery (3.3.1) before the real 3.6.1. Nothing calls `nanogallery2()`.
- **FormSubmit**: contact form and every subscribe form.

Not used anywhere in the in-scope pages: spinner, back-to-top, `.btn-play` / `#videoModal`, `#shopNowBtn` blink, `.sticky-top` scroll logic, `.testimonial-carousel`, `.primary-button`, `.csnav`. All of that still runs or still ships. `js/main.js` always calls `new WOW()`, the sticky-top handler, and both Owl carousels.

## Known issues — confirmed

1. **Two visual systems.** Template leaf green `#88B44E` versus plant-health `#247A43` / `#14532D`. They do not share type, cards, footer, or buttons.
2. **Three greens, plus a fourth.** Navbar `#176B45`, template `#88B44E`, plant `#247A43`, and label green `#198754`.
3. **Banner contrast.** `.page-header` paints a 70% `#88B44E` wash over `images/testimonials/irewolede-PvwdlXqo85k-unsplash.jpg`. CSS sets breadcrumbs to `#F5F8F2` (about 2.4:1 on the green). Testimonials uses that light crumb colour and a dark `display-2` title. Human and Animal force the title and crumbs to `text-dark` because the light text fails, but the photo still shows through the wash, so the dark title is not reliable either. `page-header-1` has no rules.
4. **Footer contrast.** `.footer` and `.footer .btn.btn-link` are `#B0B9AE`. On the footer’s own background `#F5F8F2` that is about **1.8:1**. Markup papers over it with `text-dark` on almost every line. Hover then sets those links to `#F5F8F2`, so they disappear. `.copyright a:hover` turns the copyright link white on a white bar.
5. **Old navbar left in `css/style.css`.** Lines 86–164 (absolute 170×135 logo, uppercase links, `.csnav` blue bar) and lines 602–641 (`.primary-button` blink). Those classes are gone from the HTML. `site-nav.css` wins only because it is loaded later and uses `body .site-nav`.
6. **`css/corousal.css` is missing.** Linked from `index.html` and `testimonials.html`. Both 404. Testimonials does not use a carousel.
7. **Owl for three items.** Home and About only. The same three cards are duplicated in the HTML so the loop can run.
8. **Animate.css and Owl ship on pages that do not use them.** Leadership, Next Gen, Group, Success Stories, Testimonials, Contact, Careers, Human Health, Animal Health. Careers links Owl CSS and then errors when `main.js` calls Owl.
9. **Inline style is widespread.** `<style>` blocks: home (unused `.text-border` helpers), Next Gen panels, Success Stories list, Company Profile list (same rules copied), Human Health badge, thank-you page. `style=""` on home, about, leadership, next gen, success stories, group, contact, careers, and almost every human/animal product image (`width: 320px; height: 200px`).

## Contrast and accessibility beyond the known list

- Primary buttons: `#F5F8F2` on `#88B44E`, about 2.4:1. This is “Send Message”, “More Detail”, and the footer Send button.
- Team bios: `#AAAAAA` on white, about 2.3:1. Social icons `#919191` are similar.
- Coming-soon badge: white on `#FF9800`, about 2.1:1.
- Modal titles and one body style are `#007BFF` (`.modal-description1`, `.modal-description2`), a colour from the old template, not from either green system.
- `outline: none` on `.navbar .nav-link` in both `style.css` and `site-nav.css`. The menu button has a focus ring. Links mostly do not.
- Skip link exists only on the plant-health page.
- Social buttons are 38×38 (template) or 36×36 (plant). Under 400px the Shop Now pill drops to 36px tall. The brief’s 44px target is missed.
- Template social links have no accessible name (icon only). Plant health does.
- Heading use is loose: several pages have two `h1`s, and the catalogues use `h1` for every group title. Home photos and many product images have `alt=""`. Hero slides are labelled “Slide 2” and “Slide 3”.
- Success Stories and Company Profile `<style>` blocks style every `li` on the page, not just the article list.
- Wow.js sets content to hidden until the animation runs. With JS off, or if `main.js` throws (Careers), those blocks can stay invisible.
- Thank-you page has no way back into the site.

## Dead and duplicated code

Unreferenced by any in-scope HTML (do not delete until Phase D; product pages are out of scope and were not checked against `vendor/`):

| Path | Why it is unused |
| --- | --- |
| `css/company-profile.css` | Never linked. The same portfolio rules are inlined again in `assets/css/style.css`, which Company Profile does load. |
| `js/company-profile.js` | Never linked. It is a second copy of the Selecao `assets/js/main.js`. |
| `vendor/` | Whole BootstrapMade tree at the repo root. Pages use `assets/vendor/` or `lib/`. Zero HTML references. |
| `css/style.css` `.testimonial*`, `.btn-play`, `.modal-video`, `#spinner`, `.back-to-top`, `.product` background, `.csnav`, `.primary-button`, old `.navbar` block | No matching markup. |
| `css/plant-health.css` `.ph-nav` / `.ph-navbar` (from about line 55) | The page uses `.site-nav` now. |
| `css/plant-health.css` from line 1170 (`.ph-pd` and the rest) | Old product-detail block. Live product pages use `css/product-detail.css`. |
| `assets/css/style.css` carousel and `.page-header` rules | Company Profile has no carousel and no page header. The portfolio half of this file is the part that is live, and it duplicates `css/company-profile.css`. |

`js/main.js` still logs `$videoSrc` and binds scroll handlers for elements that are not in the DOM.

There is no `img/` directory. Every page’s favicon (`img/favicon.ico`) 404s. Company Profile also requests `assets/img/favicon.png` and `assets/img/apple-touch-icon.png`, which are not there.

## Performance and mobile

- Template pages each pull jQuery, Bootstrap JS, Wow, Easing, Waypoints, and Owl, plus two font CSS files and two icon fonts. Most of that does nothing on a given page.
- Company Profile stacks a second template on the first: second Animate.css, AOS, Boxicons, GLightbox, Isotope, Swiper, a second Bootstrap Icons file, and a second Google Fonts family (Raleway + Poppins).
- Success Stories puts jQuery and Nanogallery in the `<head>`, so they block parsing, then loads jQuery again.
- Human Health is about 106 KB of repeated modal HTML. Animal Health is about 197 KB. Plant Health keeps 63 products in one script and one modal.
- Testimonials embeds 9 YouTube iframes up front. No facade, no `loading="lazy"` on those frames.
- Images are JPEG/PNG. Plant Health is the only page aimed at WebP. Almost no `width` / `height`, no `fetchpriority`, and `loading="lazy"` appears twice in the whole in-scope set. Home carousel uses `max-height: 70%` with no real box, so the hero height is whatever the photo is. That is a layout-shift risk.
- Home and About photo tiles set `width: 400px; height: 331px` inline, which beats `w-100` and overflows a 360px screen.
- Careers iframe is always 2400px tall.
- Store cards are hard-coded 320×200, so a phone shows a card wider than the column until the image max-width kicks in unevenly.
- The footer subscribe button is `position: absolute` inside the input. On a narrow field it covers the placeholder.
- No dark mode, no `prefers-reduced-motion` on the template (the navbar and the plant-health hover states are the exceptions).

## What has to stay working

- Every current URL and file name.
- Shop Now target.
- FormSubmit action, field names (`name`, `email`, `Subject`, `message`, `whatsapp`), `_captcha=false`, and the redirect to `thankyou.html`. The contact-page footer `_next` should be corrected to the production URL when that page is rebuilt. It is a bug, not a behaviour to preserve.
- Human and animal modal content (claims, lists, tables). They have no search or filter to preserve.
- Plant-health category data, search, chips, and the single modal. That logic is the one that must keep working.
- Careers Google Form URL.
- Contact map embed.
- Testimonials video IDs.

## Implication for the redesign

The navbar in `css/site-nav.css` is the only piece already close to the new tokens (`#176B45`, `#17251D`, `#E5EBE6`, `#EBF3EE`). Everything else should be treated as legacy. Plant Health is ahead of the other catalogues on layout and accessibility, but its colour and type still need to move onto the shared tokens, and its unused `.ph-nav` / `.ph-pd` CSS should not be carried forward.

No design files were changed in this step.
