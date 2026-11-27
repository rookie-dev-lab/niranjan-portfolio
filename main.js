// Niranjan Reddy portfolio · theme "One Line × Holo Film"
// 1. The hero name zips into the nr mark (the original logo animation, kept as approved).
// 2. One pen line then draws down the page as you scroll, and undraws on the way back up.
//    The page is paper over a live holo film, and the line is a cut: the film shows through it.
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
    let i = 0;
    text.split(' ').forEach((word, wi) => {
      if (wi) h.appendChild(document.createTextNode(' '));
      const w = document.createElement('span');
      w.className = 'word'; w.setAttribute('aria-hidden', 'true');
      [...word].forEach((ch) => {
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = ch;
        s.style.setProperty('--i', i);
        s.style.setProperty('--from', `${Math.min(120, 18 + i * 6)}px`);
        w.appendChild(s); i++;
      });
      h.appendChild(w); i++;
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

  // ---------- Header ----------
  const nav = document.querySelector('.nav');
  const hero = document.querySelector('.hero');
  const letters = (text, into) => [...text].forEach((c, i) => {
    const s = document.createElement('span');
    s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', i);
    into.appendChild(s);
  });

  // Name: split into letters so it can spring in after the hero name zips into nr (CSS keys off .is-zipped)
  const nameText = nav.querySelector('.nav__name-text');
  const name = nameText.textContent; nameText.textContent = ''; letters(name, nameText);

  // Glass once you scroll, hide on the way down, return on the way up
  let lastY = scrollY;
  const onScrollNav = () => {
    const y = scrollY, dy = y - lastY;
    nav.classList.toggle('is-glass', y > 12);
    if (y < 80) { nav.classList.remove('is-hidden'); lastY = y; return; }
    if (Math.abs(dy) < 8) return;
    const keep = nav.classList.contains('is-open') || nav.querySelector(':focus-visible');
    nav.classList.toggle('is-hidden', dy > 0 && !keep);
    lastY = y;
  };
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  // Role capsule: rolls UX/UI designer → 3D artist → Motion designer, UX/UI held longest.
  // Screen readers get the static line inside .role; reduced motion keeps UX/UI designer.
  const ROLES = ['UX/UI designer', '3D artist', 'Motion designer'], HOLD = [3000, 2200, 2200];
  const roleBox = nav.querySelector('.role__words');
  const makeWord = (text) => { const w = document.createElement('span'); w.className = 'role__word'; letters(text, w); return w; };
  let roleWord = makeWord(ROLES[0]), roleIdx = 0, roleTimer = 0, rolePaused = false;
  roleBox.replaceChildren(roleWord);
  const fitRole = () => { roleBox.style.width = `${roleWord.offsetWidth}px`; };
  fitRole(); document.fonts.ready.then(fitRole);
  const nextRole = () => {
    roleIdx = (roleIdx + 1) % ROLES.length;
    const old = roleWord;
    roleWord = makeWord(ROLES[roleIdx]);
    roleWord.classList.add('is-enter');
    roleBox.appendChild(roleWord);
    fitRole();
    old.classList.add('is-out');
    setTimeout(() => old.remove(), 700);
    requestAnimationFrame(() => requestAnimationFrame(() => roleWord.classList.remove('is-enter')));
    scheduleRole();
  };
  const scheduleRole = () => {
    clearTimeout(roleTimer);
    if (!reduce && !rolePaused && !document.hidden) roleTimer = setTimeout(nextRole, HOLD[roleIdx]);
  };
  const role = nav.querySelector('.role');
  role.addEventListener('pointerenter', () => { rolePaused = true; clearTimeout(roleTimer); });
  role.addEventListener('pointerleave', () => { rolePaused = false; scheduleRole(); });
  document.addEventListener('visibilitychange', scheduleRole);
  scheduleRole();

  // Ambient sound: off by default and never starts by itself. A soft pad made in Web Audio, no files.
  // The choice is remembered for the visit; if it was on, it resumes on your first tap or key press.
  const soundBtns = [...document.querySelectorAll('.sound')];
  let actx = null, master = null, soundOn = false;
  const buildPad = () => {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.4;
    const delay = actx.createDelay(2); delay.delayTime.value = 0.42;
    const fb = actx.createGain(); fb.gain.value = 0.35;
    lp.connect(master); lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(master);
    master.connect(actx.destination);
    // A, E, A, C#, E: an open, calm chord. Each voice breathes on its own slow cycle.
    [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
      const g = actx.createGain(); g.gain.value = 0.12 / (1 + i * 0.35);
      const lfo = actx.createOscillator(), depth = actx.createGain();
      lfo.frequency.value = 0.05 + i * 0.023; depth.gain.value = g.gain.value * 0.8;
      lfo.connect(depth); depth.connect(g.gain); lfo.start();
      [-5, 5].forEach((cents, j) => {
        const o = actx.createOscillator(); o.type = j ? 'triangle' : 'sine';
        o.frequency.value = f; o.detune.value = cents; o.connect(g); o.start();
      });
      g.connect(lp);
    });
    // A little air: filtered noise, very quiet
    const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = actx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7;
    const ng = actx.createGain(); ng.gain.value = 0.012;
    noise.connect(bp); bp.connect(ng); ng.connect(master); noise.start();
  };
  const play = () => {
    if (!actx) buildPad();
    actx.resume();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.32, actx.currentTime, 0.9);
  };
  const quiet = () => {
    if (!actx) return;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0, actx.currentTime, 0.25);
    setTimeout(() => { if (!soundOn && actx) actx.suspend(); }, 1600);
  };
  const showSound = () => soundBtns.forEach((b) => {
    b.setAttribute('aria-pressed', String(soundOn));
    if (!b.classList.contains('sound--row')) b.title = soundOn ? 'Sound is on' : 'Sound is off';
    const st = b.querySelector('.sound__state'); if (st) st.textContent = soundOn ? 'On' : 'Off';
  });
  const setSound = (on, start = true) => {
    soundOn = on; showSound();
    try { sessionStorage.setItem('nr-sound', on ? 'on' : 'off'); } catch (e) {}
    if (!start) return;
    on ? play() : quiet();
  };
  soundBtns.forEach((b) => b.addEventListener('click', () => setSound(!soundOn)));
  document.addEventListener('visibilitychange', () => { if (!actx || !soundOn) return; document.hidden ? actx.suspend() : actx.resume(); });
  let remembered = null; try { remembered = sessionStorage.getItem('nr-sound'); } catch (e) {}
  if (remembered === 'on') {
    setSound(true, false);
    const resume = (e) => {
      removeEventListener('pointerdown', resume, true); removeEventListener('keydown', resume, true);
      if (soundOn && !(e.target.closest && e.target.closest('.sound'))) play();
    };
    addEventListener('pointerdown', resume, true); addEventListener('keydown', resume, true);
  }

  // Mobile menu: a disclosure under the header. Escape, a link or a tap outside closes it.
  const menuBtn = nav.querySelector('.nav__menu');
  const menuLabel = menuBtn.querySelector('.nav__menu-label');
  const setMenu = (open, focusBtn) => {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close' : 'Menu';
    if (open) nav.classList.remove('is-hidden');
    if (!open && focusBtn) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
  addEventListener('pointerdown', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); });
  matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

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
            const op = clamp(l.v * 1.7 - 0.45, 0, 1);
            l.wrap.setAttribute('opacity', op.toFixed(3));
            l.wrap.setAttribute('visibility', op < 0.02 ? 'hidden' : 'visible');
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
    if (reduce) mark.set(0);
    else if (p > 0.16) mark.set(0); else if (p < 0.08) mark.set(1);
    hero.classList.toggle('is-zipped', mark.target === 0);
    root.classList.toggle('is-zipped', mark.target === 0); // the header name appears only now
  };
  addEventListener('scroll', heroScroll, { passive: true }); heroScroll();
  loops.push((dt) => { if (hero.getBoundingClientRect().bottom > 0) mark.tick(dt); });

  // ---------- 2. The pen line: a cut through the paper that shows the film ----------
  const wrap = document.querySelector('.threaded');
  const paper = document.getElementById('paper');
  const pctx = paper.getContext('2d');
  const PAPER = getComputedStyle(root).getPropertyValue('--paper').trim() || '#f6f3fb';
  const INK = getComputedStyle(root).getPropertyValue('--ink').trim() || '#120f1c';
  const sign = document.querySelector('.contact__sign');
  const SIGN = new Path2D(LOGO);
  const signLen = sign.querySelector('.sign-path').getTotalLength();
  const measurePath = document.createElementNS(NS, 'path');
  const hidden = el('svg', { width: 0, height: 0, style: 'position:absolute;visibility:hidden' }, document.body);
  hidden.appendChild(measurePath);
  let path2d = null, len = 0, samples = [], drawn = 0, vel = 0, sDraw = 0, cutW = 12;

  // Smooth curve through points (Catmull-Rom as cubic Béziers)
  const smooth = (P) => {
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, k = 1 / 6;
      d += ` C${(p1[0] + (p2[0] - p0[0]) * k).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * k).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) * k).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * k).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };
  // A cursive loop, like the arches of the nr mark. dir 1 curls right, -1 curls left.
  const loop = (x, y, r, dir = 1) => [[x, y], [x + dir * r * 1.1, y - r * 0.9], [x + dir * r * 0.15, y - r * 1.9], [x - dir * r * 0.8, y - r * 0.9], [x + dir * r * 0.4, y + r * 0.25]];

  const build = () => {
    const box = wrap.getBoundingClientRect();
    const W = box.width, narrow = W < 700;
    const rel = (sel) => { const n = document.querySelector(sel); if (!n) return null; const r = n.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, w: r.width, h: r.height }; };
    const textRight = (sel) => { const n = document.querySelector(sel); const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); return r.right - box.left; };
    const edgeL = narrow ? 12 : Math.max(24, rel('.proof').l + 8);
    const edgeR = narrow ? W - 12 : Math.min(W - 24, rel('.proof').r - 8);
    const proof = rel('.proof__list'), workH = rel('#work-title'), wide = rel('.card--wide'), cards = [...document.querySelectorAll('.work .card:not(.card--wide)')].map((c) => { const r = c.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top }; });
    const labsH = rel('#labs-title'), labs = rel('.labs'), aboutH = rel('#about-title'), about = rel('.about'), text = rel('.about__text'), tl = rel('.timeline'), contactL = rel('#contact .label');
    const sr = sign.getBoundingClientRect();
    const sx = sr.left - box.left + ((34 - 24) / 180) * sr.width, sy = sr.top - box.top + ((70 - 44) / 120) * sr.height;
    const r = narrow ? 26 : 44;
    let P = [];
    // Leaves the hero from the middle, swings across the proof strip
    if (narrow) P.push([W * 0.5, -2], [edgeR - 2, proof.t - 6], [edgeR - 2, proof.b - 10]);
    else P.push([W * 0.5, -2], [W * 0.62, proof.t - 26], [edgeR, proof.t + proof.h * 0.5]);
    P.push([W * 0.55, proof.b + 34], [edgeL + 30, proof.b + 70]);
    // Curls around the end of the Work heading
    const hx = Math.min(edgeR - r * 1.4, textRight('#work-title') + r * 1.4);
    P.push([hx - r * 2, workH.t - 20], ...loop(hx, workH.t + workH.h * 0.75, r, 1));
    // Threads behind the big card, out through the gaps between cards
    if (cards.length === 2 && !narrow) {
      const gx = (cards[0].r + cards[1].l) / 2, g1 = (wide.b + cards[0].t) / 2;
      P.push([wide.r - 60, wide.t + 40], [wide.l + wide.w * 0.4, wide.b - 30], [gx - 80, g1], [gx, g1 + 6], [gx, cards[0].t + 60], [gx, cards[0].b - 30], [gx + 70, cards[0].b + 46]);
    } else {
      P.push([edgeR, wide.t + 30], [edgeL, wide.b + 10], [edgeR, cards[0].b + 10]);
    }
    // Swoops right, loops beside the Labs heading, ducks behind the lab cards
    P.push([edgeR - 20, labsH.t - 60], ...loop(edgeR - r * 1.6, labsH.t + labsH.h * 0.6, r * 0.8, -1));
    P.push([labs.l + labs.w * 0.75, labs.t + labs.h * 0.5], [labs.l + labs.w * 0.25, labs.t + labs.h * 0.6], [edgeL, labs.b + 50]);
    // Big curl before About, then down the gutter between the story and the timeline
    const ax = Math.min(edgeR - r * 1.6, textRight('#about-title') + r * 1.6);
    P.push([W * 0.45, aboutH.t - 40], ...loop(ax, aboutH.t + aboutH.h * 0.7, r * 1.1, 1));
    if (!narrow) { const gx = (text.r + tl.l) / 2; P.push([gx, about.t + 10], [gx - 10, about.t + about.h * 0.5], [gx + 6, about.b - 10]); }
    else P.push([edgeR, about.t + 40], [edgeR - 6, about.b - 40]);
    // Final swing into the signature
    P.push([W * 0.5, about.b + 50], [Math.max(10, edgeL - 20), Math.min(sy - 30, about.b + 110)], [Math.max(12, sx - 60), sy + 46], [sx, sy]);
    const d = smooth(P);
    measurePath.setAttribute('d', d);
    path2d = new Path2D(d);
    len = measurePath.getTotalLength();
    samples = []; let maxY = -Infinity;
    for (let l = 0; l <= len; l += 6) { maxY = Math.max(maxY, measurePath.getPointAtLength(l).y); samples.push([l, maxY]); }
    samples.push([len, Math.max(maxY, measurePath.getPointAtLength(len).y)]);
    drawn = Math.min(drawn, len);
    cutW = narrow ? 9 : 12;
  };
  const lengthAtY = (y) => {
    if (!samples.length || y <= 0) return 0;
    let lo = 0, hi = samples.length - 1;
    if (y >= samples[hi][1]) return len;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid][1] < y) lo = mid + 1; else hi = mid; }
    return samples[lo][0];
  };

  const inkables = [...document.querySelectorAll('.scribble, .zip, .card, .lab svg')];
  const ink = (penY) => {
    const top = wrap.getBoundingClientRect().top;
    inkables.forEach((e) => {
      const on = penY > e.getBoundingClientRect().top - top - 40;
      e.classList.toggle(e.classList.contains('zip') ? 'is-in' : 'is-inked', on);
    });
  };

  const sizePaper = () => { const d = Math.min(devicePixelRatio || 1, 2); paper.width = innerWidth * d; paper.height = innerHeight * d; pctx.setTransform(d, 0, 0, d, 0, 0); };
  const paint = (penPt, showPen) => {
    const W = innerWidth, H = innerHeight, box = wrap.getBoundingClientRect();
    pctx.globalCompositeOperation = 'source-over';
    pctx.clearRect(0, 0, W, H);
    if (box.top > H || box.bottom < 0) return;
    // The paper sheet, with rounded top corners where it rises over the hero
    pctx.fillStyle = PAPER;
    pctx.beginPath();
    pctx.roundRect ? pctx.roundRect(0, box.top, W, Math.max(0, box.height + 400), [36, 36, 0, 0]) : pctx.rect(0, box.top, W, box.height + 400);
    pctx.fill();
    // The cut: wherever the pen has drawn, the paper is removed and the film shows
    pctx.save();
    pctx.translate(box.left, box.top);
    pctx.globalCompositeOperation = 'destination-out';
    pctx.lineCap = 'round'; pctx.lineJoin = 'round';
    pctx.lineWidth = cutW;
    pctx.setLineDash([Math.max(0.01, drawn), len + 10]);
    if (drawn > 0.5) pctx.stroke(path2d);
    pctx.setLineDash([]);
    // Signature at the end, cut the same way
    if (sDraw > 0) {
      const sr = sign.getBoundingClientRect(), sc = sr.width / 180, k = ease(sDraw);
      pctx.save();
      pctx.translate(sr.left - box.left, sr.top - box.top); pctx.scale(sc, sc); pctx.translate(-24, -44);
      pctx.lineWidth = 11; pctx.setLineDash([signLen * k, signLen + 10]);
      pctx.stroke(SIGN);
      pctx.restore();
    }
    pctx.restore();
    // The pen point: ink with a pearl ring, like the logo's lead point
    pctx.globalCompositeOperation = 'source-over';
    if (showPen) {
      pctx.beginPath(); pctx.arc(penPt.x + box.left, penPt.y + box.top, 8, 0, Math.PI * 2);
      pctx.fillStyle = INK; pctx.fill(); pctx.lineWidth = 3; pctx.strokeStyle = PAPER; pctx.stroke();
    }
  };

  build(); sizePaper();
  new ResizeObserver(() => build()).observe(wrap);
  addEventListener('resize', sizePaper);
  document.fonts.ready.then(build);

  if (reduce) {
    root.classList.add('reduce');
    drawn = len; sDraw = 1;
    inkables.forEach((e) => e.classList.add(e.classList.contains('zip') ? 'is-in' : 'is-inked'));
    const still = () => paint(null, false);
    addEventListener('scroll', still, { passive: true }); addEventListener('resize', () => { build(); drawn = len; still(); });
    still();
  } else {
    loops.push((dt) => {
      const top = wrap.getBoundingClientRect().top;
      const target = lengthAtY(innerHeight * 0.6 - top);
      vel += (-90 * (drawn - target) - 19 * vel) * dt; drawn = clamp(drawn + vel * dt, 0, len);
      if (Math.abs(drawn - target) < 1.5 && Math.abs(vel) < 4) { drawn = target; vel = 0; }
      const p = measurePath.getPointAtLength(drawn);
      const arrived = drawn >= len - 4;
      sDraw = clamp(sDraw + (arrived ? dt / 1.3 : -dt / 0.6), 0, 1);
      ink(arrived ? Infinity : p.y);
      let penPt = p, showPen = drawn > 2 && !arrived;
      if (sDraw > 0 && sDraw < 0.995) {
        const sr = sign.getBoundingClientRect(), box = wrap.getBoundingClientRect(), sc = sr.width / 180;
        const q = sign.querySelector('.sign-path').getPointAtLength(signLen * ease(sDraw));
        penPt = { x: sr.left - box.left + (q.x - 24) * sc, y: sr.top - box.top + (q.y - 44) * sc }; showPen = true;
      }
      paint(penPt, showPen);
    });
  }

  // ---------- 3. The holographic film (WebGL), behind everything ----------
  const cv = document.getElementById('film');
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) { cv.style.background = 'linear-gradient(120deg,#f4c6e6,#b9a6ff 40%,#8fe3e0 70%,#f6b6c8)'; return; }
  let mx = 0.7, my = 0.4, tmx = 0.7, tmy = 0.4;
  addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth; tmy = 1 - e.clientY / innerHeight; }, { passive: true });
  const FS = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return s;}
float field(vec2 p){vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));return fbm(p+2.2*q);}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 a=vec2(r.x/r.y,1.);vec2 p=uv*a*.75;
 float f=field(p);float e=.004;
 vec2 g=vec2(field(p+vec2(e,0))-f,field(p+vec2(0,e))-f)/e;
 vec3 N=normalize(vec3(-g*.22,1.));vec3 L=normalize(vec3((m-.5)*2.2,1.));
 float th=f*1.1+dot(N.xy,vec2(.8,.5))*.55+t*.03+uv.x*.25;
 vec3 iri=.5+.5*cos(6.2831*(th+vec3(0.,.33,.67)));iri=mix(iri,iri*iri,.35);
 float spec=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),26.);float diff=.55+.45*dot(N,L);
 vec3 col=mix(vec3(.95,.93,.99),iri,.7)*diff+spec*.7;
 vec2 cell=fract(gl_FragCoord.xy/5.)-.5;col*=1.-smoothstep(.36,.3,length(cell))*.06;
 gl_FragColor=vec4(col,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uM = gl.getUniformLocation(prog, 'm');
  const sizeFilm = () => { const d = Math.min(devicePixelRatio || 1, 1.25); cv.width = innerWidth * d; cv.height = innerHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
  sizeFilm(); addEventListener('resize', () => { sizeFilm(); if (reduce) frameFilm(); });
  const tStart = performance.now();
  const frameFilm = () => {
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, reduce ? 8 : (performance.now() - tStart) / 1000 + 8); gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (reduce) frameFilm(); else loops.push(() => { if (!document.hidden) frameFilm(); });
})();
