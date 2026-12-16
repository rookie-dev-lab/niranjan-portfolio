# Niranjan Reddy — portfolio foundations

Static HTML, one stylesheet and one JavaScript module. No build step.
No pages, animation or interactive behavior yet.

[Design source](https://www.figma.com/design/CAeKJKEzHc9yAmgtDuXpdA/Portfolio?node-id=138-1228)

## Editing

Keep all styles in styles.css in this order.

1. Figma variables. Light is the default. Set data-theme="dark" on the document root to select dark colors. Edit primitives before changing semantic aliases.
2. Text classes. Display/XL maps to .t-display-xl. Load Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono and Caveat when building the first page.
3. Shared UI kit. Add reusable component styles here, including new components. Combine .ui-avatar with .ui-avatar--owner and .t-label-s for the owner initial.
4. Page-specific styles. Group rules under a named comment per page.

Keep all authored scripts in main.js. When 3D is needed, dynamically import a pinned Three.js version from this module. Keep the initial page static until motion is requested.

## Git workflow

Start substantial changes on a new branch from current dev. Test there, push the branch, then merge into dev. Leave main and backup branches untouched.
