# Shared header and footer

Every page, including the product pages, gets the same header and footer from two files:

- `docs/partials/navbar.html`
- `docs/partials/footer.html`

`scripts/build.mjs` copies them into `<!-- ag:navbar -->` … `<!-- /ag:navbar -->` and the matching footer markers. Run `node scripts/build.mjs` after editing a partial. It also fills the 127 product pages.

## Links

Paths in the partials start with `/` (`/contact-us.html`, `/images/AshwamedhGroupLogo.webp`), so the same markup works on the home page and under `/products/`. The skip link is the one exception: `#main` on marketing pages and `#product` on a product page, because the product `<main id="product">` stays as it is.

## Active page

`scripts/build.mjs` turns `{{active:id}}` into the class `is-current` and `{{current:id}}` into `aria-current="page"`. The ids for the marketing pages are listed in that file. A product page is not in the list. The build reads its breadcrumb (`nav.az-crumb`) and marks **Products** plus Plant, Human, or Animal Health.

## Add a link

1. Add the `<a href="/your-page.html">` in `docs/partials/navbar.html` (and the footer column if it should be there too).
2. If the link should show as the current page, give it `{{active:your-id}}` and `{{current:your-id}}`, then add that id to `activeIds` and `currentId` in `scripts/build.mjs`.
3. Run `node scripts/build.mjs`.

Dropdown parents are `<button>` elements. The pages they open are real `<a href>` links. `js/nav.js` opens them with click, Enter, Space, and the arrow keys, and it runs the phone drawer.

## Styles

`css/site-shell.css` is the only stylesheet for the shell. Class names start with `ag-header` and `ag-footer`. It defines its own colours and falls back to the shared tokens (`--ag-green-700` and the rest) when `css/tokens.css` is loaded. Product pages do not load the token file. The shell still uses Plus Jakarta Sans, loaded with a preload and `display=swap`, so it does not follow the product page’s Poppins headings.

The header height is `--ag-header-h`. `js/nav.js` measures `#siteNav` and also sets `--az-nav` and `--az-offset`, which the Replace page uses for its in-page link row.
