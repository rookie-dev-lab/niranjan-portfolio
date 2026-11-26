// Niranjan Reddy portfolio · theme "One Line"
// 1. The hero name zips into the nr mark (the original logo animation, kept as approved).
// 2. One pen line then draws down the page as you scroll, and undraws on the way back up.
// 3. Whatever the pen reaches gets inked: headings zip in, drawings draw, notes get written.
(async () => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const LOGO = 'M34 70 C 48 66, 62 70, 70 80 C 60 104, 54 140, 66 146 C 80 152, 80 110, 72 84 C 82 56, 126 50, 134 84 C 124 108, 118 140, 130 146 C 144 152, 144 110, 136 86 C 146 62, 186 58, 192 80 C 196 92, 190 102, 184 104';

  // ---------- Split zip headings into letters (screen readers get the plain text) ----------
  document.querySelectorAll('.zip').forEach((h) => {
    const text = h.textContent;
    h.setAttribute('aria-label', text);
    h.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.style.setProperty('--from', `${Math.min(120, 18 + i * 6)}px`);
      h.appendChild(s);
    });
  });

  // ---------- One animation loop for everything ----------
  const loops = [];
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    loops.forEach((fn) => fn(dt));
    requestAnimationFrame(frame);
  });

  // ---------- Nav turns solid once the hero is behind you ----------
  const nav = document.querySelector('.nav');
  const hero = document.querySelector('.hero');
  const onScrollNav = () => nav.classList.toggle('is-solid', scrollY > hero.offsetHeight - 80);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  // ---------- 1. Hero: the approved zip animation ----------
  const FONT_PX = 150, FONT = `700 ${FONT_PX}px "Bricolage Grotesque"`;
  const t0 = performance.now();
  while (performance.now() - t0 < 3000) {
    try { await document.fonts.load(FONT, 'niranjan reddy'); } catch (e) {}
    if (document.fonts.check(FONT, 'niranjan reddy')) break;
    await new Promise((r) => setTimeout(r, 120));
  }
  const mctx = document.createElement('canvas').getContext('2d');
  const measure = (s) => { mctx.font = FONT + ', "Arial Black", sans-serif'; return mctx.measureText(s).width; };
  const setName = (words, x0 = 34, gap = FONT_PX * 0.26) => {
    const out = []; let x = x0;
    words.forEach((w, wi) => {
      if (wi > 0) x += gap;
      for (let i = 0; i < w.length; i++) out.push({ ch: w[i], word: wi, idx: i, x0: x + measure(w.slice(0, i)) });
      x += measure(w);
    });
    return out;
  };
  const GL = setName(['niranjan', 'reddy']);
  const RI = GL.findIndex((g) => g.word === 1), R = GL[RI];
  const N_AT = 46, R_AT = N_AT + measure('nr') - measure('r');
  const NAME_W = Math.max(...GL.map((g) => g.x0)) + measure('y') + 40;

  function ZipMark(svg) {
    const rootG = el('g', {}, svg);
    const L = GL.map((g, i) => {
      const keep = i === 0 || i === RI;
      const wrap = el('g', {}, rootG);
      const inner = el('g', { transform: `translate(${g.x0} 0)` }, wrap);
      el('text', { x: 0, y: 146, class: 'ltr' }, inner).textContent = g.ch;
      const dx = g.word === 0 ? (keep ? N_AT - g.x0 : N_AT + 20 - g.x0) : (R_AT - R.x0) + (keep ? 0 : R.x0 + 10 - g.x0);
      return { g, keep, wrap, v: 1, vv: 0, tg: 1, delay: 0, dx };
    });
    const logo = el('path', { d: LOGO, class: 'logo' }, svg);
    const len = logo.getTotalLength();
    logo.style.strokeDasharray = len; logo.style.strokeDashoffset = len;
    const spark = el('circle', { r: 7.5, class: 'spark', opacity: 0 }, svg);
    let target = 1, hold = 0, draw = 0, drawing = false, logoOp = 0, z = 0, zv = 0;
    const FULL = { x: -10, w: NAME_W + 20 }, FOCUS = { x: -15, w: 260 };
    const api = {
      get target() { return target; },
      set(t) {
        if (t === target) return; target = t;
        L.forEach((l) => { const order = l.g.word === 0 ? l.g.idx : l.g.idx + 2; l.delay = (t ? order : 9 - order) * 0.035; });
        hold = 0; if (t === 1) drawing = false; else draw = 0;
      },
      tick(dt) {
        let moving = false;
        L.forEach((l) => {
          if (l.delay > 0) l.delay -= dt; else l.tg = target;
          l.vv += (-210 * (l.v - l.tg) - 21 * l.vv) * dt; l.v += l.vv * dt;
          if (Math.abs(l.v - l.tg) > 0.01 || Math.abs(l.vv) > 0.05) moving = true;
          const x = l.dx * (1 - l.v);
          if (l.keep) l.wrap.setAttribute('transform', `translate(${x.toFixed(2)} 0)`);
          else {
            const s = 0.3 + 0.7 * clamp(l.v, 0, 1), cx = l.g.x0 + 30;
            l.wrap.setAttribute('transform', `translate(${(x + cx * (1 - s)).toFixed(2)} ${(146 * (1 - s)).toFixed(2)}) scale(${s.toFixed(3)})`);
            l.wrap.setAttribute('opacity', clamp(l.v * 1.7 - 0.45, 0, 1).toFixed(3));
          }
        });
        if (target === 0 && !moving && !drawing) { hold += dt; if (hold > (reduce ? 0 : 0.35)) { drawing = true; draw = reduce ? 1 : 0; } }
        if (drawing && draw < 1) draw = Math.min(1, draw + dt / 1.3);
        const kd = ease(draw);
        logoOp = target === 0 && drawing ? 1 : Math.max(0, logoOp - dt * 7);
        logo.style.strokeDashoffset = (len * (1 - kd)).toFixed(2);
        logo.setAttribute('opacity', logoOp.toFixed(3));
        const letterOp = target === 0 && drawing ? (draw >= 1 ? 0 : 1 - 0.82 * Math.min(1, draw * 4)) : 1;
        L.forEach((l) => { if (l.keep) l.wrap.style.opacity = letterOp; });
        if (drawing && target === 0 && draw < 1) { const p = logo.getPointAtLength(len * kd); spark.setAttribute('cx', p.x); spark.setAttribute('cy', p.y); spark.setAttribute('opacity', 1); }
        else spark.setAttribute('opacity', 0);
        // Zoom from the full name to the nr mark
        const zt = target === 0 ? 1 : 0; zv += (-60 * (z - zt) - 17 * zv) * dt; z += zv * dt;
        const r = svg.getBoundingClientRect(), a = r.width && r.height ? r.height / r.width : 0.5;
        const w = FULL.w + (FOCUS.w - FULL.w) * z;
        const cx = FULL.x + FULL.w / 2 + (FOCUS.x + FOCUS.w / 2 - (FULL.x + FULL.w / 2)) * z, cy = 116 + (104 - 116) * z;
        svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(2)} ${(cy - (w * a) / 2).toFixed(2)} ${w.toFixed(2)} ${(w * a).toFixed(2)}`);
      },
    };
    return api;
  }

  const mark = ZipMark(document.querySelector('.hero__logo'));
  const heroScroll = () => {
    const p = scrollY / Math.max(1, hero.offsetHeight - innerHeight);
    if (reduce) { mark.set(0); return; }
    if (p > 0.16) mark.set(0); else if (p < 0.08) mark.set(1);
    hero.classList.toggle('is-zipped', mark.target === 0);
  };
  addEventListener('scroll', heroScroll, { passive: true }); heroScroll();
  loops.push((dt) => { if (hero.getBoundingClientRect().bottom > 0) mark.tick(dt); });

  // ---------- 2. The pen line ----------
  const wrap = document.querySelector('.threaded');
  const svg = el('svg', { class: 'thread', 'aria-hidden': 'true' });
  wrap.prepend(svg);
  const line = el('path', { class: 'thread__line' }, svg);
  const halo = el('circle', { class: 'thread__halo', r: 16 }, svg);
  const pen = el('circle', { class: 'thread__pen', r: 7 }, svg);
  const sign = document.querySelector('.contact__sign');
  let len = 0, samples = [], drawn = 0, vel = 0;

  const build = () => {
    const box = wrap.getBoundingClientRect();
    const pts = [...wrap.querySelectorAll('.knot')].map((k) => { const r = k.getBoundingClientRect(); return [r.left - box.left, r.top - box.top]; });
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    let [px, py] = [pts[0][0], 0];
    let d = `M${px} ${py}`;
    pts.forEach(([x, y], i) => {
      const end = i === pts.length - 1;
      const ty = y - 64, sw = (i % 2 ? -1 : 1) * Math.min(26, x * 0.5);
      d += ` C${px + sw} ${py + (ty - py) * 0.4}, ${x - sw} ${py + (ty - py) * 0.6}, ${x} ${ty}`;
      if (!end) {
        // A cursive loop at every section, borrowed from the arches of the nr mark
        d += ` C${x} ${y - 10}, ${x + 46} ${y - 4}, ${x + 40} ${y - 40} C${x + 34} ${y - 76}, ${x - 8} ${y - 58}, ${x} ${y}`;
        px = x; py = y;
      } else {
        // Last stretch: swing into the start of the signature mark
        const r = sign.getBoundingClientRect();
        const sx = r.left - box.left + ((34 - 24) / 180) * r.width, sy = r.top - box.top + ((70 - 44) / 120) * r.height;
        d += ` C${x} ${ty + 60}, ${sx - 60} ${sy}, ${sx} ${sy}`;
      }
    });
    line.setAttribute('d', d);
    len = line.getTotalLength();
    line.style.strokeDasharray = `${len} ${len}`;
    samples = []; let maxY = 0;
    for (let l = 0; l <= len; l += 6) { maxY = Math.max(maxY, line.getPointAtLength(l).y); samples.push([l, maxY]); }
    samples.push([len, Math.max(maxY, line.getPointAtLength(len).y)]);
    drawn = Math.min(drawn, len);
  };

  const lengthAtY = (y) => {
    let lo = 0, hi = samples.length - 1;
    if (y <= 0) return 0; if (y >= samples[hi][1]) return len;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid][1] < y) lo = mid + 1; else hi = mid; }
    return samples[lo][0];
  };

  // Things the pen inks as it passes (and un-inks when it goes back up)
  const inkables = [...document.querySelectorAll('.scribble, .zip, .card, .lab svg')];
  const ink = (penY) => {
    const top = wrap.getBoundingClientRect().top + scrollY;
    inkables.forEach((e) => {
      const y = e.getBoundingClientRect().top + scrollY - top;
      const on = penY > y - 40;
      e.classList.toggle(e.classList.contains('zip') ? 'is-in' : 'is-inked', on);
    });
  };

  // Signature at the end: the nr mark draws once the line arrives
  const sp = sign.querySelector('.sign-path'), sPen = sign.querySelector('.sign-pen');
  const sLen = sp.getTotalLength();
  sp.style.strokeDasharray = sLen; sp.style.strokeDashoffset = sLen;
  let sDraw = 0;

  const resize = () => { build(); };
  build();
  new ResizeObserver(resize).observe(wrap);
  document.fonts.ready.then(build);

  if (reduce) {
    line.style.strokeDashoffset = 0; pen.style.display = halo.style.display = 'none';
    sp.style.strokeDashoffset = 0;
    inkables.forEach((e) => e.classList.add(e.classList.contains('zip') ? 'is-in' : 'is-inked'));
    return;
  }

  loops.push((dt) => {
    const top = wrap.getBoundingClientRect().top;
    const target = lengthAtY(innerHeight * 0.62 - top);
    // Same spring feel as the logo, softened a little for scrolling
    vel += (-90 * (drawn - target) - 19 * vel) * dt; drawn = clamp(drawn + vel * dt, 0, len);
    line.style.strokeDashoffset = (len - drawn).toFixed(1);
    const p = line.getPointAtLength(drawn);
    const showPen = drawn > 2 && drawn < len - 2;
    pen.setAttribute('cx', p.x); pen.setAttribute('cy', p.y); halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
    pen.style.opacity = halo.style.opacity = showPen ? 1 : 0;
    // Signature draws when the line has fully arrived, reverses when it leaves
    const arrived = drawn >= len - 4;
    ink(arrived ? Infinity : p.y);
    sDraw = clamp(sDraw + (arrived ? dt / 1.3 : -dt / 0.6), 0, 1);
    const k = ease(sDraw);
    sp.style.strokeDashoffset = (sLen * (1 - k)).toFixed(1);
    if (sDraw > 0 && sDraw < 1) { const q = sp.getPointAtLength(sLen * k); sPen.setAttribute('cx', q.x); sPen.setAttribute('cy', q.y); sPen.style.opacity = 1; }
    else sPen.style.opacity = 0;
  });
})();
