# niranjan-portfolio
Portfolio website of Niranjan Reddy, UX/UI designer. Live at https://niranjanreddy.in.

Plain HTML, CSS and JS. No build step. Run it with `npx serve .` (open `http://localhost:3000`).

## Structure
```
index.html                 home: Nav · Hero · Proof · Work · Labs · About · Testimonials · Contact + footer
work/<project>.html        case studies, all from one template
404.html  robots.txt  sitemap.xml  favicon.svg  CNAME
assets/css/
  tokens.css               colours, type, spacing, motion values (change them here only)
  base.css                 reset, typography, utilities, the one reduced-motion rule
  components.css           UI kit: pill, panel, row link, stack, tag, roller, wave…
  layout.css               header, footer, column, section heads (every page)
  home.css                 home sections
  case-study.css           case study template
  motion.css               opt-in animation layer (see below)
assets/js/
  ui.js                    UI kit behaviours (roller, wave, disclosure)
  header.js                header: hide on scroll, role roller, menu, current section
  sound.js                 ambient sound for the header's sound pill
  motion.js                opt-in animation layer
  analytics.js             Google Analytics + Microsoft Clarity (fill in the IDs)
assets/img/                images; og-image.png is the link preview
docs/                      project brief and the UI kit showcase (not indexed)
```

## Animation: opt-in layers
The site is fully static by default. Everything is real HTML and visible with JS off.
- An element animates only if it has `data-anim="reveal"` (or `"fade"`). Remove the attribute and it is static.
- `data-motion="off"` on a section turns off every effect inside it.
- Motion turns on only when JS runs, the visitor has not chosen reduced motion, and the URL has no `?motion=off`.
- Deleting `motion.css` and `motion.js` leaves a complete, working site.
- New effects go in `motion.css` (and `motion.js` if they need script), never in the section CSS.

Old experiments (pen line, holo film, nr zip) are kept on the branch `archive/one-line-experiments`.

## Before launch (placeholders)
- `assets/Niranjan-Reddy-Resume.pdf` (linked from header, hero and contact)
- Real email, LinkedIn and Behance links in Contact
- Case study content and images in `work/*.html`; project results on the home cards
- `GA_ID` and `CLARITY_ID` in `assets/js/analytics.js`
- Final logo for `favicon.svg` and `assets/img/og-image.png`

## Branches
Feature branches come off `dev`; pull requests go into `dev`.
