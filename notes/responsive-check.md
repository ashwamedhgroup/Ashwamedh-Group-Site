# Responsive check

`node scripts/responsive-check.mjs` loads the published site and reports layout problems. Publish first with `node scripts/build.mjs`, because the checker serves `public/` and does not read the source CSS directly.

Playwright is a dev dependency. Install it with `npm install` and `npx playwright install chromium`. Do not commit `node_modules/`.

The script checks home, about, leadership, next gen, success stories, group, company profile, testimonials, contact, careers, thank-you, all products, the three catalogues, and a sample of product pages (one plant, one human, one animal, Replace 1.5% A.S., Flytroler, the longest product name, and the longest description). Widths are 320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920, and 2560, plus landscape phones at 667×375 and 844×390.

It flags horizontal scroll, elements past the viewport edge, clipped text, tap targets under 44×44 for primary controls, images wider than their container, fixed or sticky bars covering the heading or a control, body text under 14px, and a viewport tag that blocks zoom. Screenshots and `report.json` go in `.responsive/`, which is gitignored. The process exits with code 2 when any page scrolls sideways.

Desktop Shop Now, nav links at 992px and up, carousel dots, eyebrow labels, team role badges, and the Replace category line are left out of the report. They are labels, not body copy, and the desktop bar is not treated as a phone tap-target failure.
