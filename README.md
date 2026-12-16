# niranjanreddy.in

Portfolio of Niranjan Reddy, AI product designer. Plain HTML, CSS and JS with no build step, served by GitHub Pages.

## Structure

```
index.html            Home page (all sections)
404.html              Not-found page
favicon.svg, robots.txt, sitemap.xml, CNAME
assets/
  css/                ALL styles live here, loaded in this order:
    tokens.css        Colours, type sizes, spacing, radius, shadows, easings (from the Figma variables)
    base.css          Reset + text style classes (t-display-*, t-h2, t-body-*, ...) + colour classes
    components.css    Buttons, chips, stickies, selection overlay, toast ...
    layout.css        Header, mobile menu, footer
    home.css          Home sections: banner, intro, work stack, how I work, labs, about
    motion.css        Reveal and entrance animations (off for reduced motion)
  js/
    main.js           Starts everything
    smooth.js         Lenis smooth scroll, the single scroll source
    avatar.js         Three.js avatar (looks, blinks, head follow, AI props)
    banner.js         3-screen pinned banner
    work.js           Selected work stacking cards
    process.js        How I work board timeline
    header.js, ui.js, sections.js
  models/avatar.glb   3D avatar (meshopt compressed)
  img/                Avatar renders, OG image
  vendor/             three r174, gsap 3.15, lenis 1.3 (local copies)
```

## Rules

- Use the tokens and text style classes only. No raw hex or one-off font sizes outside tokens.css.
- Fonts: Bricolage Grotesque (headings), Schibsted Grotesk (body), JetBrains Mono (labels), Caveat (one handwritten note).
- `?motion=off` in the URL turns animation off for testing.

## Run locally

```
python3 -m http.server 8000
```

## Branches

`dev` is live (niranjanreddy.in). Each page is built on `page/<name>-v1` and merged into `dev` by pull request. `main` gets final work only. `portfolio-v1` is the old site backup, never touch it.
