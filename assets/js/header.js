// Header behaviour, shared by every page. Needs ui.js.
// - hides on the way down, returns on the way up
// - role capsule rolls through the roles (UI.roller)
// - Menu opens the panel stack (UI.disclosure)
// - the menu marks the section you are in with a dot (home page only)
// Without JS the header is still usable: name, Let's talk, and the footer links.
(() => {
  const nav = document.querySelector('.nav');
  if (!nav || !window.UI) return;

  // Hide on the way down, return on the way up
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, dy = y - lastY;
    if (y < 80) { nav.classList.remove('is-hidden'); lastY = y; return; }
    if (Math.abs(dy) < 8) return;
    const keep = nav.classList.contains('is-open') || nav.querySelector(':focus-visible');
    nav.classList.toggle('is-hidden', dy > 0 && !keep);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Role capsule: screen readers get the static line next to it
  const roller = nav.querySelector('.roller');
  if (roller) UI.roller(roller, roller.dataset.words.split('|'), (roller.dataset.holds || '').split('|').map(Number));

  // Menu: a stack of panels under the pills
  const menu = nav.querySelector('.menu');
  const menuBtn = nav.querySelector('.nav__menu');
  if (!menu || !menuBtn) return;
  UI.disclosure(menuBtn, menu, {
    scope: nav,
    onToggle: (open) => { nav.classList.toggle('is-open', open); if (open) nav.classList.remove('is-hidden'); },
  });

  // Current section dot: only for links that point at a section on this page
  const links = [...menu.querySelectorAll('.row-link')]
    .map((a) => ({ a, target: document.getElementById((a.getAttribute('href') || '').split('#')[1] || '') }))
    .filter((l) => l.target);
  if (!links.length) return;
  const mark = () => {
    const y = innerHeight * 0.4;
    let cur = links[0];
    links.forEach((l) => { if (l.target.getBoundingClientRect().top <= y) cur = l; });
    links.forEach((l) => (l === cur ? l.a.setAttribute('aria-current', 'location') : l.a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
})();
