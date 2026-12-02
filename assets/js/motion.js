// Motion layer (opt-in). See assets/css/motion.css for the contract.
// Turns on only when JS runs, reduced motion is off and the URL has no ?motion=off.
// Elements with data-anim get .is-in when they scroll into view, once.
// Removing this file (and motion.css) leaves a complete static site.
(() => {
  const off =
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    new URLSearchParams(location.search).get('motion') === 'off' ||
    !('IntersectionObserver' in window);
  if (off) return;

  const items = [...document.querySelectorAll('[data-anim]')].filter((el) => !el.closest('[data-motion="off"]'));
  if (!items.length) return;

  // Anything already on screen at load shows at once, so nothing above the fold waits.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  items.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in');
    else io.observe(el);
  });

  // Only now hide what is still waiting: if anything above failed, nothing was hidden.
  document.documentElement.classList.add('motion');
})();
