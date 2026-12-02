// Niranjan Reddy · UI kit behaviours (components.css styles them). Load before header.js.
// UI.roller(el, words, holds)  text that rolls through a list like a counter wheel
// UI.wave(button, onChange)    the sound line: straight when off, flowing wave when on
// UI.disclosure(button, panel) open/close with Escape, outside click and label swap
window.UI = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Roller ----------
  function roller(el, words, holds = []) {
    const make = (t) => { const w = document.createElement('span'); w.className = 'roller__word'; w.textContent = t; return w; };
    let idx = 0, cur = make(words[0]), timer = 0, paused = false;
    el.replaceChildren(cur);
    const fit = () => { el.style.width = `${cur.offsetWidth}px`; };
    fit(); document.fonts && document.fonts.ready.then(fit);
    const next = () => {
      idx = (idx + 1) % words.length;
      const old = cur;
      cur = make(words[idx]); cur.classList.add('is-enter');
      el.appendChild(cur); fit();
      old.classList.add('is-out');
      setTimeout(() => old.remove(), 700);
      requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.remove('is-enter')));
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!reduce && !paused && !document.hidden) timer = setTimeout(next, holds[idx] || 2500);
    };
    // Pause while the pointer is over its pill
    const host = el.closest('.pill') || el;
    host.addEventListener('pointerenter', () => { paused = true; clearTimeout(timer); });
    host.addEventListener('pointerleave', () => { paused = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    schedule();
    return { next, pause: () => { paused = true; clearTimeout(timer); }, resume: () => { paused = false; schedule(); } };
  }

  // ---------- Wave ----------
  // A line across the icon. Off: straight. On: a sine wave grows in from the middle and flows
  // sideways; the ends stay pinned so it reads as a plucked string. Off again: it settles flat.
  function wave(btn, onChange) {
    const svg = btn.querySelector('svg.wave');
    svg.setAttribute('viewBox', '0 0 28 20');
    const path = svg.querySelector('path') || svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    let on = btn.getAttribute('aria-pressed') === 'true', amp = on ? 1 : 0, vel = 0, phase = 0, raf = 0, last = 0;
    const draw = () => {
      let d = '';
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, x = 2 + t * 24;
        const env = Math.sin(Math.PI * t);            // pinned ends
        const y = 10 + 5.2 * amp * env * Math.sin(t * Math.PI * 4 - phase);
        d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      path.setAttribute('d', d);
    };
    const tick = (now) => {
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
      const target = on ? 1 : 0;
      vel += (-120 * (amp - target) - 14 * vel) * dt; amp += vel * dt;   // spring, slight overshoot
      phase += dt * 7;
      draw();
      if (on || Math.abs(amp) > 0.002 || Math.abs(vel) > 0.01) raf = requestAnimationFrame(tick);
      else { amp = 0; vel = 0; draw(); raf = 0; last = 0; }
    };
    const set = (v, silent) => {
      on = v;
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? 'Sound is on' : 'Sound is off';
      if (reduce) { amp = on ? 0.7 : 0; draw(); }
      else if (!raf) raf = requestAnimationFrame(tick);
      if (!silent && onChange) onChange(on);
    };
    btn.addEventListener('click', () => set(!on));
    draw();
    return { set, get on() { return on; } };
  }

  // ---------- Disclosure ----------
  // A button that opens a panel. Escape closes and returns focus; a click outside or on a link inside closes.
  function disclosure(btn, panel, { scope = panel, onToggle } = {}) {
    const label = btn.querySelector('[data-open-label]');
    const texts = label ? [label.dataset.closedLabel || label.textContent, label.dataset.openLabel] : null;
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    const set = (open, focusBtn) => {
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
      if (label) label.textContent = texts[open ? 1 : 0];
      if (onToggle) onToggle(open);
      if (!open && focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => set(!isOpen()));
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) set(false, true); });
    addEventListener('pointerdown', (e) => { if (isOpen() && !scope.contains(e.target)) set(false); });
    return { set, get open() { return isOpen(); } };
  }

  return { reduce, roller, wave, disclosure };
})();
