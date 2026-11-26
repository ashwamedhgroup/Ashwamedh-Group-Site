# CSS map

Load order on a redesigned page: Bootstrap, then `tokens.css`, `base.css`, `components.css`, `site-nav.css`, then that page’s file. `css/ag-design.css` is a reference only and is not loaded.

Phase A redesigned the home page. Phase B redesigned the about, story, contact, careers, and thank-you pages. Phase C redesigned the three product catalogues. `css/plant-health.css` and `css/style.css` are no longer linked from these pages. They have not been deleted.

| Page | HTML | Stylesheets |
| --- | --- | --- |
| Home | `index.html` | Shared stack + `css/pages/home.css` |
| About Company | `about-company.html` | Shared stack + `css/pages/about-company.css` |
| Leadership | `leadership.html` | Shared stack + `css/pages/leadership.css` |
| Next Gen Leadership | `nextGenLeadership.html` | Shared stack + `css/pages/next-gen-leadership.css` |
| Success Stories | `successStories.html` | Shared stack + Swiper + `css/pages/success-stories.css` |
| Group of Companies | `group-of-companies.html` | Shared stack + `css/pages/group-of-companies.css` |
| Company Profile | `company-profile.html` | Shared stack + GLightbox + `css/pages/company-profile.css` |
| Testimonials | `testimonials.html` | Shared stack + `css/pages/testimonials.css` |
| Contact | `contact-us.html` | Shared stack + `css/pages/contact.css` |
| Careers | `careers.html` | Shared stack + `css/pages/careers.css` |
| Thank you | `thankyou.html` | Shared stack + `css/pages/thankyou.css` |
| Human Health | `human-health-products.html` | Shared stack + `css/pages/human-health.css`. Product copy is in `js/data/human-health.js`. |
| Animal Health | `animal-health-products.html` | Shared stack + `css/pages/animal-health.css`. Product copy is in `js/data/animal-health.js`. |
| Plant Health | `plant-health-products.html` | Shared stack + `css/pages/plant-health.css`. Product copy is in `js/data/plant-health.js`. |

The shared stack is `css/bootstrap.min.css`, `css/tokens.css`, `css/base.css`, `css/components.css`, `css/site-nav.css`.

Scripts on redesigned pages: Bootstrap 5.0.0 bundle, `js/theme.js`, `js/motion.js`. Success Stories also loads Swiper and `js/pages/success-stories.js`. Company Profile also loads GLightbox and `js/pages/company-profile.js`. Testimonials loads `js/pages/testimonials.js`. Each catalogue loads its data file and `js/pages/catalogue.js`. No jQuery, Owl, Wow.js, or `js/main.js` on these pages.

`css/style.css` and `css/plant-health.css` are no longer linked from the redesigned pages. They have not been deleted.
