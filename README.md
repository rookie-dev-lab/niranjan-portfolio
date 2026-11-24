# niranjan-portfolio
Personal portfolio website of Niranjan Reddy, UX/UI designer who thinks like a 3D artist.

## Concept: viewport shading
The home page can be drawn the way a 3D tool draws a scene. A switch in the navigation (or the `Z` key) changes the whole page between:

- **Rendered**: the final design (default).
- **Clay**: every material turns to matte clay, so only structure and hierarchy remain.
- **Wireframe**: outlines, the layout grid, live measurements and design notes that explain why each section is built the way it is.

## Run locally
Static files, no build step. Open `index.html`, or run `npx serve .` and open the printed URL.

## Files
- `index.html`: the home page (nav, hero, proof strip, selected work, labs, about, contact).
- `styles.css`: layout, the three shading modes, motion (respects reduced-motion).
- `main.js`: mode switching, design notes, measurements, hero orbit and scroll entrances.
