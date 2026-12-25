# Niranjan Reddy — Portfolio

Static HTML, CSS and JavaScript. No build step.

## Structure

```
index.html               Home
work/index.html          Work page      (address: /work)
services/index.html      Services page  (address: /services)
labs/index.html          Labs page      (address: /labs)

css/styles.css           All styles
js/main.js               All scripts
js/view.js               Accessibility bar. Loads first, so saved choices apply before the page shows
js/vendor/               Libraries made by others: three.js, Matter.js. Do not edit

images/                  Pictures used on the site
  tools/                 Logos on the cubes around the portrait
  process/               How I work, phone steps
  labs/                  More than screens
assets/                  Other files
  models/Orbit12.glb     3D portrait
  Niranjan-Reddy-CV.pdf  CV. Keep this path, people may have the link

favicon.svg, CNAME       Must stay in the root
HANDOFF.md               How publishing works, unfinished parts, fragile parts
```

`old files/` exists only on Niranjan's Mac. Git ignores it.

## Run locally

```
python3 -m http.server 8975 --bind 127.0.0.1
```

Then open http://127.0.0.1:8975/

## Rules

- Keep all CSS in `css/styles.css` in this order: Figma variables, text styles, reusable UI kit, then rules grouped by page.
- Keep all scripts in `js/main.js`. Only the accessibility bar is separate, in `js/view.js`.
- After changing CSS or JavaScript, change the `?v=` text in every HTML page, so browsers load the new file.
- `dev` is the live site. Make bigger changes on a new branch and merge after testing.

[Home design in Figma](https://www.figma.com/design/CAeKJKEzHc9yAmgtDuXpdA/Portfolio?node-id=138-1229)
