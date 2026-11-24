// Niranjan Reddy portfolio: viewport shading modes, design notes and light motion.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const MODES = ['wireframe', 'clay', 'rendered'];
  const LABELS = { wireframe: 'Wireframe', clay: 'Clay', rendered: 'Rendered' };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sweep = document.querySelector('.sweep');
  const label = document.querySelector('[data-mode-label]');

  // ---- Design notes and live measurements (visible in Wireframe mode) ----
  document.querySelectorAll('[data-note]').forEach((el) => {
    const note = document.createElement('span');
    note.className = 'note';
    note.setAttribute('aria-hidden', 'true');
    note.textContent = el.dataset.note;
    el.appendChild(note);
  });

  const measured = document.querySelectorAll('.card__link, .lab, .btn, .hero__text, .proof__list li');
  const dims = [];
  measured.forEach((el) => {
    const d = document.createElement('span');
    d.className = 'dim';
    d.setAttribute('aria-hidden', 'true');
    el.style.position ||= 'relative';
    el.appendChild(d);
    dims.push([el, d]);
  });
  const measure = () => {
    if (root.dataset.mode !== 'wireframe') return;
    dims.forEach(([el, d]) => {
      const r = el.getBoundingClientRect();
      d.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    });
  };
  window.addEventListener('resize', measure, { passive: true });

  // ---- Mode switching ----
  const apply = (mode) => {
    root.dataset.mode = mode;
    document.querySelectorAll('.shading [data-set-mode]').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.setMode === mode));
    });
    if (label) label.textContent = LABELS[mode];
    try { localStorage.setItem('viewport-mode', mode); } catch (e) {}
    measure();
  };

  const setMode = (mode) => {
    if (!MODES.includes(mode) || mode === root.dataset.mode) return;
    if (reduceMotion.matches || !document.startViewTransition) { apply(mode); return; }
    sweep.classList.remove('run'); void sweep.offsetWidth; sweep.classList.add('run');
    document.startViewTransition(() => apply(mode));
  };

  apply(MODES.includes(root.dataset.mode) ? root.dataset.mode : 'rendered');

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set-mode]');
    if (b) setMode(b.dataset.setMode);
  });

  // Arrow keys inside the radiogroup, and Z anywhere (as in 3D tools) to cycle.
  const group = document.querySelector('.shading');
  group.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = MODES[(MODES.indexOf(root.dataset.mode) + step + MODES.length) % MODES.length];
    setMode(next);
    group.querySelector(`[data-set-mode="${next}"]`).focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'z' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    setMode(MODES[(MODES.indexOf(root.dataset.mode) + 1) % MODES.length]);
  });
  // Roving tabindex so the group is one tab stop.
  const syncTabs = () => group.querySelectorAll('button').forEach((b) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; });
  new MutationObserver(syncTabs).observe(group, { attributes: true, subtree: true, attributeFilter: ['aria-checked'] });
  syncTabs();

  // ---- Orbit the exploded stack with the pointer ----
  const stack = document.querySelector('.stack');
  const scene = stack && stack.querySelector('.stack__scene');
  if (scene && window.matchMedia('(hover: hover)').matches) {
    let raf = 0;
    window.addEventListener('pointermove', (e) => {
      if (reduceMotion.matches) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        scene.style.setProperty('--rz', `${-38 + x * 24}deg`);
        scene.style.setProperty('--rx', `${56 - y * 16}deg`);
      });
    }, { passive: true });
  }

  // ---- Staggered entrances on scroll (content is never hidden without JS) ----
  const items = document.querySelectorAll('.section__head, .card, .lab, .about__text, .timeline li, .proof__list li');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => {
      const siblings = [...el.parentElement.children];
      el.style.setProperty('--d', siblings.indexOf(el) % 4);
      el.classList.add('in-view');
      io.observe(el);
    });
  }
})();
