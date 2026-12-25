# Portfolio handoff

- **Publish** — GitHub Pages serves the root of `dev` in `rookie-dev-lab/niranjan-portfolio`. Pushing there updates https://niranjanreddy.in/ automatically. No build. Keep `CNAME` and allow for Pages caching.
- **Local** — From `/Users/niranjan/Documents/Portfolio`, run `python3 -m http.server 8975 --bind 127.0.0.1`. Open http://127.0.0.1:8975/. Earlier versions are in `old files/`, which is not in git.
- **Sources** — [Figma](https://www.figma.com/design/CAeKJKEzHc9yAmgtDuXpdA/Portfolio?node-id=138-1229) has Home under VIsuals and components under UI Kit. On Niranjan’s Mac, `/Users/niranjan/Documents/Codex/2026-12-13/new-chat-5/outputs/` contains `Orbit12.blend`, the matching `Orbit12.glb`, `Orbit12-Codex.zip` and `Orbit12-Smooth.patch`. The site uses `assets/models/Orbit12.glb`. Transfer the Blender source separately.
- **Unfinished** — Work, Services and Labs have empty main areas. Home projects are previews. The glass header is a CSS approximation. Retest the new footer on physical touch devices. Rectangle clamps fought the physics engine and made letters jump. The current implementation uses convex glyph outlines and spring dragging.

## Fragile behaviour in js/main.js and css/styles.css

- **Portrait** — Both colour layers and the name mask share one transform. Slowing the entrance alone still caused a flash. Start below the viewport before the first render. Preserve GLB animation tracks, camera crop and cached silhouettes.
- **Orbit** — Cube depth switches around the head. Orbit position and local tilt are separate so pointer movement cannot interrupt the path. Keep one logo per cube and check touch for sticky hover.
- **How I work, desktop** — Five moments share one pinned timeline: asks land, get crossed off, get sorted, wireframe turns into the finished screen, annotations. Progress divides scroll distance by section height minus pin height. Changing either, the `starts` list or the 1440 × 900 scene scale can desynchronise the four controls.
- **How I work, phone** — One card with four steps. Arrows or a sideways swipe change the step; nothing moves on by itself. The scene is drawn at 350 px and scaled with `--fit`. In Design the slider is a real range input, so swipes that start on it drag the line instead.
- **Accessibility bar** — `js/view.js` runs before the page shows and wraps `matchMedia`, so the Less motion choice also controls every reduced-motion rule in main.js and styles.css. Text size and bold skip pictures and demo screens: add new ones to the `PICTURES` list. The icon lifts above the big name on the first screen.
- **Section ruler** — From 768px it is the full bar, with the section name beside it on hover or touch. On phones it rests as one 4px line at the edge (`.section-line`, position in `--at`); touch opens the full bar without names. Sliding steps the page from section to section (continuous scrolling raced and stuttered), and `.is-sliding` keeps the header and accessibility icon away.
- **Snapping** — Native proximity snapping pulled too far. Desktop now settles only within 24px of an edge after scrolling stops. Keep this separate from the section ruler and reduced-motion mode.
