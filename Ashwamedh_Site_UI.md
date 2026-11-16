# Ashwamedh Group site UI

This note describes the look and styling of every page except the product detail pages in `products/`. Those pages use `css/product-detail.css` and are outside this document.

There are two visual systems.

- The company template covers the home page, the about pages, testimonials, contact, careers, and the human-health and animal-health catalogues.
- The plant-health catalogue is a separate green layout in `css/plant-health.css`.

Both systems share the same navbar from `css/site-nav.css`.

## Pages

| Page | File | System |
| --- | --- | --- |
| Home | `index.html` | Template |
| About Company | `about-company.html` | Template |
| Leadership | `leadership.html` | Template |
| Next Gen Leadership | `nextGenLeadership.html` | Template |
| Success Stories | `successStories.html` | Template |
| Group of Companies | `group-of-companies.html` | Template |
| Company Profile | `company-profile.html` | Template, plus a portfolio overlay |
| Testimonials | `testimonials.html` | Template |
| Contact | `contact-us.html` | Template |
| Careers | `careers.html` | Template |
| Human Health catalogue | `human-health-products.html` | Template store grid |
| Animal Health catalogue | `animal-health-products.html` | Template store grid |
| Plant Health catalogue | `plant-health-products.html` | Catalogue system |
| Thank you | `thankyou.html` | Standalone message |

## Shared stack

Template pages load this, in order:

1. Open Sans (body) and Playfair Display (headings) from Google Fonts.
2. Font Awesome 5.10 and Bootstrap Icons 1.4.
3. Animate.css and Owl Carousel, even on pages that do not use them.
4. `css/bootstrap.min.css`, a Bootstrap 5 build with the Ashwamedh palette.
5. `css/style.css`, the template layer.
6. `css/site-nav.css`, which replaces the old navbar.
7. Plus Jakarta Sans, used by the navbar.

The plant-health page uses Plus Jakarta Sans for the whole page and does not load Playfair Display, Animate.css, or Owl Carousel.

`css/style.css` still contains the older navbar rules (an absolutely positioned logo, uppercase links, a blue `.csnav` bar, and a blinking `.primary-button`). Those classes are no longer in the page markup. `site-nav.css` is loaded after `style.css` and is the bar that visitors see.

## Shared navbar

Defined in `css/site-nav.css`. Class `site-nav`. The header is sticky, white at 92% opacity, with a 14px backdrop blur and a 1px bottom border `#E5EBE6`.

Colors:

| Token | Value | Use |
| --- | --- | --- |
| `--sn-g1` | `#176B45` | Shop Now, current link, hover |
| `--sn-g1-dk` | `#0F4F32` | Shop Now hover |
| `--sn-tx` | `#17251D` | Link text |
| `--sn-bd` | `#E5EBE6` | Borders |
| `--sn-tint` | `#EBF3EE` | Hover pill, dropdown hover |
| `--sn-tint2` | `#DCEBE1` | Mobile dropdown rail |

The inner wrap is centered. It is 1200px wide up to 1399px and 1320px from 1400px, with side padding of `clamp(0.75rem, 3vw, 2rem)` plus the device safe-area inset.

The bar has three pieces: the logo (`images/logo-122x39.png`), the link row, and a green pill labeled Shop Now. Shop Now opens `https://www.ashwamedhmart.com/products` in a new tab. On hover it darkens, lifts 1px, and gains a green shadow. That motion is removed when the user prefers reduced motion.

Links are sentence case, weight 600, in Plus Jakarta Sans. The current page uses the `active` class and `aria-current="page"`. Home is current only on the home page. About Us is current on the six about pages, and the matching dropdown item is current too. Products is current on all three catalogues, with Plant, Human, or Animal Health current inside the menu. Testimonials, Contact us, and Careers are current only on their own pages.

Dropdowns:

- About Us: About Company, Leadership, Next Gen Leadership, Success Stories, Group Of Companies, Company Profile.
- Products: Plant Health, Human Health, Animal Health.

From 992px up, links sit in one centered row. Each link is a pill: hover fills it with `--sn-tint`. A dropdown opens on hover and on keyboard focus, 8px below the item, white, 14px radius, with a soft shadow. A 12px invisible bridge keeps the menu open while the pointer moves down to it. The menu button is hidden.

Below 992px the bar is a three-column grid: logo, Shop Now pushed to the right, then a 44 by 40px menu button. The links drop into a full-width list under that row. Each link is at least 44px tall. Dropdowns open in place, indented, with a 2px green rail on the left. The open list scrolls inside the bar and does not grow past the screen. On a product page the list also leaves room for the bottom buy bar. Under 400px the logo drops to 30px tall and Shop Now uses smaller type. In a short landscape window (under 500px tall) the bar and the link height shrink.

## Template visual system

### Color

From `css/style.css` and the customized Bootstrap file:

| Name | Value | Where it shows |
| --- | --- | --- |
| Primary | `#88B44E` | Buttons, section-title line, links, carousel arrows |
| Secondary | `#FB9F38` | Available as Bootstrap secondary; rarely used on these pages |
| Light | `#F5F8F2` | Page background tint, footer band, form wells |
| Dark / body text | `#252C30` | Headings and body copy |
| Footer muted | `#B0B9AE` | The `.footer` color token; most footer text is then forced to dark in the markup |
| Success | `#198754` | Small uppercase labels such as "Leadership" |
| White | `#FFFFFF` | Cards, copyright bar |

Bootstrap utility classes do the rest: `text-primary`, `text-dark`, `bg-light`, `bg-white`, `shadow-sm`, `btn-primary`, `btn-dark`, `btn-outline-primary`.

### Type

- Body: Open Sans, 16px, weight 400, line-height 1.5, color `#252C30`.
- Headings `h1`–`h6`: Playfair Display, weight 700, color `#252C30`.
- Large titles use Bootstrap display classes. `.display-6` is the usual page title. `.display-2` and `.display-5` appear on the testimonial and health-catalogue banners. Display type is weight 900.
- Eyebrow lines such as "Founder" and "Chairman" reuse `fs-5 fw-medium text-primary display-6`, so they are green Playfair, not small labels.
- The navbar is the exception: Plus Jakarta Sans, and it does not use Playfair.

### Section title

`.section-title` is the recurring heading block. It has 3rem of space below and 2rem of padding. A green line (`#88B44E`, 2px, half the block width) sits on the bottom edge. A 28px dark dot with a 10px white ring sits on that line. On a centered title the line and the dot are centered too. Most titles are capped around 500–700px and centered with `mx-auto`.

### Buttons

- `.btn` transitions over 0.5s and uses weight 500.
- Primary buttons are leaf green with light text, usually `rounded-pill`.
- Dark buttons are `#252C30` with white text. The home-page "Explore Products" buttons use this.
- Outline primary is used for "Read More" on the about page.
- Square icon buttons are 38px (32px small, 48px large), used for the footer social row.

### Page banner

`.page-header` is a full-width cover photo (`images/testimonials/irewolede-PvwdlXqo85k-unsplash.jpg`) with a 70% green wash (`rgba(136, 180, 78, .7)`). Breadcrumbs inside it are 18px and light colored. Testimonials uses this banner with a dark title. Human Health and Animal Health add the class `page-header-1`, which has no rules of its own, and they paint the title and breadcrumbs dark.

### Cards and media

- Home pillar cards are white, `shadow-sm`, centered, overlapping the photo above them by `mt-n5`.
- Team members (`.team .member`) are white, centered, with a soft shadow, 30px padding, and a round photo at 60% of the card width. The role line is 13px. The bio line is 14px italic `#AAAAAA`. Social icons are `#919191` and turn `#5CB874` on hover.
- Store cards (`.store-item`) are centered and carry a two-layer gray shadow. The photo is fixed at 320 by 200px. A green pill, "More Detail", opens a Bootstrap modal.
- Leadership pages wrap the article in `.border-ex`, a soft 5px drop shadow.
- Product modals use a 20px radius. The title line is 24px blue (`#007BFF`). Supporting lines are 16px, and one variant is also blue. Tables have a `#DDD` grid, a `#F8F9FA` header, and a `#F2F2F2` row hover. The first cell of each row is bold.

### Motion

Wow.js fade and slide classes (`wow fadeIn`, `fadeInUp`, `slideInDown`) are on most template sections. Owl Carousel draws the home pillar slider: green 55px round arrows that turn white with green icons on hover. The testimonial carousel styles in `style.css` (white card, 30px green frame, stretching dots) are not on the live testimonials page. That carousel markup is commented out.

### Footer

The template footer is a full-width `bg-light` band with four columns that stack to two at the medium breakpoint and one on a phone:

1. Our Office: address, phone, email, then four 38px dark round social buttons (X, Facebook, YouTube, LinkedIn).
2. Quick Links: About us, Products, Testimonials, Contact us.
3. Product Categories: Plant Health, Human Health, Animal Health.
4. Subscribe: a WhatsApp number field with a green Send button pinned to the right of the input. The form posts to FormSubmit and returns to `thankyou.html`.

A white copyright strip sits under the band: "Ashwamedh@copyright, All Right Reserved."

### Home page

`index.html` opens with a Bootstrap carousel of four full-width photographs from `images/corosol/`. `.c-img` makes each slide cover the width and caps its height at 70%. The page also links `css/corousal.css`, which is not in the project.

Under the carousel, a centered Playfair title reads "Welcome to Ashwamedh Group". The intro is a two-column row. The left column is three tinted, center-aligned paragraphs with asymmetric corners (`border-radius: 0 20px 0 20px`): `#F5F5F5`, `#E0F7FA`, and `#D1C4E9`. The right column is a photo grid.

"Our Three Compensatory Pillars" is an Owl carousel of Plant Health, Human Health, and Animal Health, each repeated. A photo up to 350px tall sits above a white overlapping card with a green Playfair name, a short paragraph, and a dark "Explore Products" button. Each card links to the matching catalogue.

### About Company

A two-column intro: a 450px square portrait on the left, and a Playfair role list on the right (Founder, Chairman, President, Vice President, Member Of Board Of Studies, Area Of Work). A green outline pill links to the leadership page. A centered paragraph follows.

"Our Team" is a four-column grid of `.team .member` cards (`col-lg-3 col-md-6`). The page then repeats the three-pillar carousel from the home page and ends with the template footer.

### Leadership

No banner. The content sits in one shadowed `.border-ex` container. A small green uppercase label says "Leadership". A full-width banner photo is followed by two columns: roles, awards, publications, and speciality on the left, and a biography on the right. Role names use the same green Playfair treatment as the about page.

### Next Gen Leadership

Same shadowed container and green uppercase label. The banner photo is 400px tall and cropped with `object-fit: cover`. Page-only styles in the document head:

- `.leadership-highlight` is a `#F8F9FA` panel with a 4px `#198754` left border.
- `.nextgen-title` is `#198754` with a 60 by 3px green underline.
- `.role-section` stacks blocks separated by a dashed `#DEE2E6` line.
- `.international-exp` is a pale blue panel (`#F0F8FF`, 8px radius).
- `.vision-box` is a pale green panel (`#E8F5E9`, 8px radius).

### Success Stories

A small green uppercase label, then a Swiper slider with a 3px gray frame, next and previous arrows, and dots. Five photographs rotate. Below that, "Success story of Ashwamedh" is a list. List items are justified, 16px (14px under 768px), with a green check in a 25px circle (`#178A5B` stroke and glyph, no fill). Nanogallery2 is linked in the head and is not used in the body.

### Group of Companies

Three stacked blocks, each with 50px of space above the later ones: Ashwamedh Agritech & Farm Solution Systems, the animal-health company, and the human-health company. Each block has a green uppercase label, a centered Playfair title, and Bootstrap cards in a `col-lg-4` grid. Cards are default Bootstrap: white, 1px border, centered title and paragraph. There is no custom card color.

### Company Profile

This page also loads `assets/css/style.css`, Boxicons, GLightbox, and AOS. The top is a `.portfolio` grid from `css/company-profile.css`: three brochure pages at `col-lg-4`. The image zooms to 1.2 on hover. A dark translucent bar fades in at the bottom with a white title, a peach subtitle (`#FEDAC0`), and a white plus icon that turns `#FD9F5B`. Clicking the plus opens the scan in a lightbox.

Under the grid, long text sections (Introduction and the sections that follow) use the same green-check list and the 16px / 14px `.responsive-text` scale as Success Stories.

### Testimonials

A `.page-header` banner with the title "Testimonial" and a Home breadcrumb. A centered Playfair line reads "what our clients say about our products". The quote carousel is commented out. The live content is a `col-lg-4` grid of YouTube embeds, each 100% wide and 315px tall.

### Contact

A full-bleed photograph (`images/contact-us/Kunal 05.jpg`) sits under the navbar. Then a centered "Contact Us" title. The form and the map are side by side from the large breakpoint, and stacked below it.

The form uses Bootstrap floating labels: name and email on one row, then subject, a 120px message box, and a green pill "Send Message". It posts to FormSubmit and returns to `thankyou.html`.

The map is a 16:9 responsive frame (`.google-map-responsive`): the iframe is absolutely positioned over a box with `padding-bottom: 56.25%`.

### Careers

A centered section title with a green "Careers" eyebrow and the Playfair line "Build Your Career With Ashwamedh Group". One centered paragraph follows. The application is an embedded Google Form, 100% wide and 2400px tall, inside a `bg-light rounded shadow-sm` frame.

### Human Health and Animal Health catalogues

Both open with the green photo banner and a dark title ("Human Health Products" or "Animal Health Products") plus a breadcrumb back to Home.

Products are grouped under centered `.section-title` headings (for example "Medicated Lozenges"). Each group is a `col-lg-3 col-md-6` grid of `.store-item` cards: a 320 by 200 photo, a name, a one-line claim, and a green "More Detail" pill.

The pill opens a Bootstrap modal. The header is `bg-info` with white text. The body centers a large claim, then a two-column layout of blue labels and lists, and sometimes a specification table. Human Health can show an orange "coming soon" badge (`#FF9800`, white text, 20px radius) pinned to the top-left of a card. Animal Health uses the same card and modal pattern.

## Plant Health catalogue

`plant-health-products.html` sets `body.ph-page`. The page background is `#F8FAF8`. All type is Plus Jakarta Sans. The content column is `min(1720px, 100% - clamp(28px, 5vw, 80px))`.

### Color

| Token | Value | Use |
| --- | --- | --- |
| `--ph-green` | `#247A43` | Buttons, active chip, icons |
| `--ph-green-dark` | `#14532D` | Hero, footer, stat numbers |
| `--ph-green-soft` | `#EDF6EF` | Button hover |
| `--ph-bg` | `#F8FAF8` | Page and search field |
| `--ph-card` | `#FFFFFF` | Cards and stat tiles |
| `--ph-ink` | `#18271E` | Headings and body |
| `--ph-muted` | `#5C6B63` | Descriptions, eyebrows |
| `--ph-line` | `#E6ECE7` | Borders |
| `--ph-radius` | `12px` | Small surfaces |
| `--ph-shadow` | `0 10px 28px rgba(20, 83, 45, 0.07)` | Toolbar and menus |

A skip link, "Skip to products", sits off screen until focused, then drops to the top in dark green.

### Hero

The hero is dark green (`#14532D`) with two soft radial glows and three thin white circles as decoration. Padding scales from 40px to 76px on top. An eyebrow, "ASHWAMEDH · PLANT HEALTH", is 12px, weight 700, tracked out at `0.16em`, in white at 78% opacity.

The title is three stacked lines, weight 800, from about 2.05rem to 3.6rem, with tight line-height and a slight negative letter-spacing. The lead paragraph is white at 90% opacity, capped at 66 characters, with relaxed 1.7 line-height.

Three white stat tiles sit under the lead. On a phone they stack. From 540px they sit in a row of three. The number is 1.7rem, weight 800, dark green, in tabular figures. The label under it is 0.78rem, weight 600, muted.

### Search and filters

A white toolbar overlaps the hero by 46px and sticks 8px below the navbar. It has a 14px radius, a hairline border, and the green shadow. Below 992px the search field is full width and the category chips wrap onto the next line. From 992px the search is at most 340px and the chips sit on the right.

The search field is 46px tall, with a muted magnifying-glass icon. Focus turns the border green and adds a 3px green ring. Chips scroll sideways and hide their scrollbar. A chip is a white 10px-radius button. The selected chip (`.is-on`) is solid green with white text. Hover turns the border and text green.

### Category blocks and cards

Each category starts with a 40px rounded icon in that category's accent color, a weight-800 title, a small count in the accent color, and a muted description capped at 70 characters.

Cards sit in a grid: 1 column, 2 from 560px, 3 from 992px, 4 from 1400px, and 5 from 1800px. The gap is 16px, then 18px from 992px.

A card is white, 22px radius, with an 8px inner pad and a hairline border. Hover lifts it 3px and deepens the shadow. The photo area is 16:9 with a pale botanical gradient behind the image. The image zooms to 1.045 on hover. If there is no photo, a fallback shows a green icon, a small uppercase label, and a muted line.

The card body has an uppercase accent kicker (11px, tracked), a two-line name, a three-line muted description, and a small outlined pack line with a box icon. Two buttons sit at the bottom, stacked on a phone and side by side from 768px. Both are 42px tall and 10px radius. "View Details" is a green outline. "Buy Now" is solid green and turns dark green on hover.

An empty search shows one centered muted line: "No products match your search." Without JavaScript, a note says the catalogue needs JavaScript.

### Product modal

"View Details" opens a large Bootstrap modal, full screen on a small phone and centered with scrolling on larger screens. The panel is 16px radius with a deep green shadow. The head holds the product image, a green badge with the category, the product name, and a close button. The body uses a simple spec list: a green square bullet, pack chips, and a short note. The footer has one link, "Enquire About This Product", which goes to `contact-us.html`.

### Catalogue footer

The footer is dark green (`#14532D`), with white headings and white text at 86% opacity. It repeats the four template columns: office, quick links, product categories, and the WhatsApp subscribe field. Social links are small translucent circles. The copyright line sits under a faint white divider. Focus rings are dark green on the page and white in the footer. Card hover and image zoom are turned off when the user prefers reduced motion.

`css/plant-health.css` also contains an older product-detail block (`.ph-pd` and the rules after it). The live product pages do not use that block. They use `css/product-detail.css`.

## Thank you page

`thankyou.html` loads no site stylesheet and has no navbar or footer. A single centered block sits 100px from the top. The heading is 32px `#333`. The sentence under it is 18px `#666`: "Thank you for contacting us. We will get back to you soon."

## Stylesheet map

| File | What it styles |
| --- | --- |
| `css/bootstrap.min.css` | Grid, forms, buttons, modals, carousel, type scale. Primary `#88B44E`, dark `#252C30`, light `#F5F8F2`. |
| `css/style.css` | Section titles, team cards, store cards, page banner, footer color, contact map, product modals. |
| `css/site-nav.css` | The sticky navbar on every page in this note except `thankyou.html`. |
| `css/plant-health.css` | The plant-health catalogue only. |
| `css/company-profile.css` | The brochure grid and hover overlay on Company Profile. |
| `assets/css/style.css` | Extra template rules loaded only by Company Profile. |
| Page `<style>` blocks | Next Gen Leadership panels, Success Stories and Company Profile check lists, the Human Health coming-soon badge, the home-page text shadow helpers. |
