// Accessibility bar in the bottom right corner: text size, bold, contrast, less motion.
// Loads at the end of <head>, after the styles, so saved choices apply before the page shows.
{
  const KEY = 'nr-view';
  const root = document.documentElement;
  const SIZES = [1, 1.2, 1.4];
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const state = {
    size: SIZES.includes(saved.size) ? saved.size : 1,
    bold: saved.bold === true,
    contrast: saved.contrast === true,
    calm: typeof saved.calm === 'boolean' ? saved.calm : null, // null follows the computer setting
    last: saved.last || ''
  };

  // Less motion. Every reduced-motion rule in main.js and styles.css follows this choice.
  const native = window.matchMedia.bind(window);
  const system = native('(prefers-reduced-motion: reduce)');
  const isCalm = () => state.calm ?? system.matches;
  const answer = query => query.replace(/\(prefers-reduced-motion\s*(?::\s*([\w-]+)\s*)?\)/g,
    (all, value = 'reduce') => (value === 'reduce') === isCalm() ? '(min-width:0px)' : '(max-width:0px)');
  const queries = new Map();
  window.matchMedia = query => {
    if (!/prefers-reduced-motion/.test(query)) return native(query);
    if (queries.has(query)) return queries.get(query);
    const listeners = new Set();
    let value = native(answer(query)).matches;
    const list = {
      media: query,
      get matches() { return value; },
      addEventListener: (type, listener) => { if (type === 'change') listeners.add(listener); },
      removeEventListener: (type, listener) => listeners.delete(listener),
      addListener: listener => listeners.add(listener),
      removeListener: listener => listeners.delete(listener),
      update() {
        const next = native(answer(query)).matches;
        if (next === value) return;
        value = next;
        listeners.forEach(listener => listener.call(list, {matches:next, media:query}));
      }
    };
    queries.set(query, list);
    return list;
  };
  const motionRules = [];
  (function collect(rules) {
    for (const rule of rules) {
      if (rule.media && /prefers-reduced-motion/.test(rule.media.mediaText)) motionRules.push([rule.media, rule.media.mediaText]);
      if (rule.cssRules) collect(rule.cssRules);
    }
  })([...document.styleSheets].flatMap(sheet => { try { return [...sheet.cssRules]; } catch { return []; } }));
  function applyMotion() {
    for (const [media, original] of motionRules) media.mediaText = state.calm === null ? original : answer(original);
    queries.forEach(list => list.update());
  }

  // Which option the face in the bar reacts to: the last one that is still on.
  const isOn = {size:() => state.size > 1, bold:() => state.bold, contrast:() => state.contrast, calm:() => isCalm()};
  const look = () => isOn[state.last]?.() ? state.last : ['contrast','calm','bold','size'].find(name => isOn[name]()) || '';
  function mark() {
    root.toggleAttribute('data-contrast', state.contrast);
    root.dataset.look = look();
    root.toggleAttribute('data-large', state.size > 1);
    root.toggleAttribute('data-larger', state.size > 1.2);
    root.toggleAttribute('data-bold', state.bold);
  }
  applyMotion();
  mark();
  const waiting = state.size > 1 || state.bold || state.contrast;
  if (waiting) root.classList.add('view-waiting');

  // Text size, weight and colour. Text inside pictures and demo screens keeps its design.
  const PICTURES = 'svg,canvas,script,style,.orbit,.work-art,.trip-demo,.method-asks,.method-problem,.trip-specs,.how-scene,.st-preview,.st-window,.st-ui,.style-demo,.st-note,.st-face,.layers,.lanyard,.ui-selection,.end-letters,.end-measurements,.end-name-readable,.view-bar';
  let changed = [];
  const channels = colour => (colour.match(/[\d.]+/g) || []).map(Number);
  const light = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => (Math.max(light(a), light(b)) + .05) / (Math.min(light(a), light(b)) + .05);
  function backgroundOf(element) {
    for (let node = element; node; node = node.parentElement) {
      const colour = channels(getComputedStyle(node).backgroundColor);
      if (colour.length === 3 || colour[3] > .5) return colour;
    }
    return [255, 255, 255];
  }
  function dress() {
    root.classList.add('view-measuring');
    for (const [element, property, before] of changed) {
      if (before) element.style.setProperty(property, before); else element.style.removeProperty(property);
    }
    changed = [];
    if (state.size > 1 || state.bold || state.contrast) {
      const jobs = [];
      for (const element of document.body.querySelectorAll('*')) {
        if (element.closest(PICTURES)) continue;
        if (![...element.childNodes].some(node => node.nodeType === 3 && node.data.trim())) continue;
        const style = getComputedStyle(element);
        const base = parseFloat(style.fontSize);
        const weight = Number(style.fontWeight);
        let grow = element.closest('.glass-header') ? Math.min(state.size, 1.2) : state.size;
        if (base >= 40) grow = 1; else if (base >= 24) grow = 1 + (grow - 1) / 2;
        if (grow > 1) {
          jobs.push([element, 'font-size', base * grow + 'px']);
          if (style.lineHeight.endsWith('px')) jobs.push([element, 'line-height', parseFloat(style.lineHeight) * grow + 'px']);
        }
        if (state.bold && weight < 800) jobs.push([element, 'font-weight', weight < 500 ? 700 : 800]);
        if (state.contrast) {
          const ground = backgroundOf(element);
          const colour = channels(style.color);
          if (ratio(colour, ground) < 12) {
            const best = ratio([24, 24, 29], ground) > ratio([255, 255, 255], ground) ? '#18181d' : '#ffffff';
            jobs.push([element, 'color', best]);
          }
        }
      }
      for (const [element, property, value] of jobs) {
        changed.push([element, property, element.style.getPropertyValue(property)]);
        element.style.setProperty(property, value);
      }
    }
    document.body.offsetWidth;
    root.classList.remove('view-measuring', 'view-waiting');
  }

  // Keep the visitor at the same place when the page gets longer or shorter.
  function hold(change) {
    const parts = [...document.querySelectorAll('main > section, footer')].filter(part => part.offsetHeight);
    const part = parts.find(part => part.getBoundingClientRect().bottom > innerHeight / 2);
    const top = part?.getBoundingClientRect().top;
    change();
    if (!part) return;
    const restore = () => {
      const target = top > 0 ? top : Math.max(top, Math.min(0, innerHeight - part.offsetHeight));
      const distance = part.getBoundingClientRect().top - target;
      if (Math.abs(distance) > 1) window.scrollBy({top:distance, behavior:'instant'});
    };
    restore();
    requestAnimationFrame(() => requestAnimationFrame(restore));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.className = 'view-bar';
    bar.innerHTML = `
      <button class="view-toggle" type="button" aria-label="Accessibility options" aria-expanded="false" aria-controls="view-options">
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="12.4" r="2.2" fill="currentColor"/><path d="M12.5 17.2 20 18.4l7.5-1.2M20 18.4v4m0 0-3.4 6.4M20 22.4l3.4 6.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="view-options" id="view-options" role="group" aria-label="Accessibility options" inert>
        <div class="view-row">
          <svg class="view-person" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <g class="vp-all">
              <path d="M14 122C18 98 36 84 60 84C84 84 102 98 106 122Z" fill="#18181d"/>
              <circle class="vp-head" cx="60" cy="52" r="32" fill="#fff"/>
              <g class="vp-awake"><circle cx="48" cy="54" r="4.5" fill="#18181d"/><circle cx="72" cy="54" r="4.5" fill="#18181d"/><path d="M50 67C55 72 65 72 70 67" stroke="#18181d" stroke-width="4" stroke-linecap="round"/></g>
              <path class="vp-asleep" d="M40 42C43 46 50 46 53 42M67 42C70 46 77 46 80 42" stroke="#18181d" stroke-width="4" stroke-linecap="round"/>
              <g class="vp-glasses" fill="#18181d"><rect x="33" y="42" width="25" height="19" rx="7"/><rect x="62" y="42" width="25" height="19" rx="7"/><rect x="56" y="46" width="8" height="5"/></g>
            </g>
          </svg>
          <div class="view-sizes" role="group" aria-label="Text size">
            <button type="button" data-size="1" aria-label="Normal text">A</button>
            <button type="button" data-size="1.2" aria-label="Large text">A</button>
            <button type="button" data-size="1.4" aria-label="Extra large text">A</button>
          </div>
          <i></i>
          <div class="view-switches">
            <button type="button" data-option="bold" aria-label="Bold"><b>B</b><span>Bold</span></button>
            <button type="button" data-option="contrast" aria-label="Contrast"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg><span>Contrast</span></button>
            <button type="button" data-option="calm" aria-label="Less motion"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0M4 21 20 3"/></svg><span>Less motion</span></button>
          </div>
        </div>
      </div>
      <span class="view-tip" aria-hidden="true" hidden></span>`;
    document.body.append(bar);
    const toggle = bar.querySelector('.view-toggle');
    const options = bar.querySelector('.view-options');
    const tip = bar.querySelector('.view-tip');
    const sizes = [...bar.querySelectorAll('[data-size]')];
    const switches = [...bar.querySelectorAll('[data-option]')];

    function show() {
      mark();
      sizes.forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.size) === state.size));
      switches.forEach(button => button.setAttribute('aria-pressed', isOn[button.dataset.option]()));
    }
    function apply(name, change) {
      change();
      if (isOn[name]()) state.last = name;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
      hold(() => { if (name === 'calm') applyMotion(); show(); dress(); });
    }
    sizes.forEach(button => button.onclick = () => apply('size', () => { state.size = Number(button.dataset.size); }));

    // Phones show icons only, so the name appears above the icon for 2 seconds.
    let tipTimer;
    function name(button) {
      tip.textContent = `${button.getAttribute('aria-label')} ${isOn[button.dataset.option]() ? 'on' : 'off'}`;
      tip.hidden = false;
      const space = bar.getBoundingClientRect();
      const target = button.getBoundingClientRect();
      const left = target.left + target.width / 2 - space.left - tip.offsetWidth / 2;
      tip.style.left = Math.max(0, Math.min(left, space.width - tip.offsetWidth)) + 'px';
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => { tip.hidden = true; }, 2000);
    }
    switches.forEach(button => button.onclick = () => {
      const option = button.dataset.option;
      apply(option, () => { state[option] = option === 'calm' ? !isCalm() : !state[option]; });
      name(button);
    });

    function open(yes) {
      bar.classList.toggle('is-open', yes);
      options.inert = !yes;
      toggle.setAttribute('aria-expanded', yes);
      if (!yes) tip.hidden = true;
    }
    const isOpen = () => bar.classList.contains('is-open');
    toggle.onclick = () => open(!isOpen());
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !isOpen()) return;
      if (options.contains(document.activeElement)) toggle.focus({preventScroll:true});
      open(false);
    });
    document.addEventListener('pointerdown', event => { if (isOpen() && !bar.contains(event.target)) open(false); });
    bar.addEventListener('focusout', event => { if (event.relatedTarget && !bar.contains(event.relatedTarget)) open(false); });

    // Keep the icon above the big name on the first screen.
    const bigName = document.querySelector('.orbit-names');
    const stage = bigName?.parentElement;
    function lift() {
      let distance = 0;
      if (stage && stage.getBoundingClientRect().bottom >= innerHeight - 1) {
        const word = bigName.children[1].getBoundingClientRect();
        if (word.right > innerWidth - 76) distance = Math.max(0, Math.round(innerHeight - bigName.getBoundingClientRect().top - 12));
      }
      bar.style.setProperty('--lift', distance + 'px');
    }
    if (bigName) {
      new ResizeObserver(lift).observe(bigName);
      addEventListener('scroll', lift, {passive:true});
      addEventListener('resize', lift);
      addEventListener('intromove', lift);
      lift();
    }

    show();
    dress();
    let timer;
    const later = () => {
      if (state.size === 1 && !state.bold && !state.contrast) return;
      clearTimeout(timer);
      timer = setTimeout(dress, 120);
    };
    new MutationObserver(records => {
      if (records.some(record => !bar.contains(record.target) && (record.type === 'attributes' || [...record.addedNodes].some(node => node.nodeType === 1)))) later();
    }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['data-open','data-step','data-phase','aria-pressed','aria-current','aria-checked']});
    addEventListener('resize', later);
    system.addEventListener('change', () => { if (state.calm === null) { applyMotion(); show(); } });
  });
  // Width can be part of a motion rule, so check again when the window changes.
  addEventListener('resize', () => queries.forEach(list => list.update()));
}

document.addEventListener('DOMContentLoaded', () => {
  const mouse = matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.className = 'visitor-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  function part(name, text = '') {
    const node = document.createElement('span');
    node.className = 'visitor-' + name;
    node.textContent = text;
    layer.append(node);
    return node;
  }
  const label = part('label'), host = part('host', 'Niranjan: Hi!');
  const traces = Array.from({length:3}, () => part('trace'));
  const rings = [part('ring'), part('ring')];
  const native = 'input:not([role]), textarea, [contenteditable], .end-letter, .flight, .how-drag, dialog';
  let timer, contact, last, trailIndex = 0, tapTimer;
  function reset() {
    clearTimeout(timer);
    clearTimeout(tapTimer);
    last = contact = null;
    host.hidden = label.hidden = true;
    for (const node of [...traces, ...rings]) node.hidden = true;
  }
  reset();
  function show(x, y, text, tap) {
    if (label.textContent !== text) label.textContent = text;
    label.hidden = false;
    const left = x + 17 + label.offsetWidth > innerWidth - 4 ? x - label.offsetWidth - 10 : x + 17;
    const top = tap || y > innerHeight - 48 ? y - 34 : y + 21;
    label.style.transform = 'translate(' + Math.max(4,left) + 'px,' + Math.max(4,top) + 'px)';
    host.style.transform = 'translate(' + Math.max(20,x-115) + 'px,' + Math.min(innerHeight-28,y+42) + 'px)';
  }
  function action(el) {
    if (!el) return 'You';
    if (el.matches('.lanyard')) return 'Flip me';
    if (el.matches('[download]')) return 'Download';
    if (el.matches('[aria-label^="Copy"]')) return 'Copy';
    if (el.matches('[role="switch"]')) return 'Toggle';
    if (el.matches('[aria-label^="Close"]')) return 'Close';
    if (el.matches('.glass-header a[href$="#contact"]')) return 'You';
    if (el.matches('a[href^="#"], .section-bar button')) return 'Jump';
    return 'Open';
  }
  function update(e) {
    if (e.pointerType !== 'mouse' || !mouse.matches || e.target.closest(native)) return reset();
    const x = e.clientX, y = e.clientY;
    const el = e.target.closest('a[href], button:enabled, [role="button"], [role="switch"]');
    const next = el?.matches('.glass-header a[href$="#contact"]') ? el : null;
    if (next !== contact) {
      clearTimeout(timer);
      host.hidden = true;
      contact = next;
      if (contact) timer = setTimeout(() => {
        host.hidden = false;
        if (!calm.matches) host.animate([{translate:'-50px 20px',opacity:0},{translate:'0 0',opacity:1}], {duration:400,easing:'ease-out'});
      }, 850);
    }
    show(x,y,contact ? 'You' : action(el));
    if (calm.matches || !last) { last = {x,y}; return; }
    const distance = Math.hypot(x-last.x,y-last.y);
    if (distance < 18) return;
    if (distance < 100) {
      const trace = traces[trailIndex++ % traces.length];
      trace.getAnimations().forEach(a => a.cancel());
      trace.hidden = false;
      trace.style.transform = 'translate(' + (last.x-2) + 'px,' + (last.y-2) + 'px)';
      trace.animate([{opacity:.22},{opacity:0}], {duration:135,fill:'forwards'});
    }
    last = {x,y};
  }
  document.addEventListener('pointermove', update, {passive:true});
  document.addEventListener('pointerover', update, {passive:true});
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) reset(); });
  window.addEventListener('blur', reset);
  mouse.addEventListener('change', reset);
  document.addEventListener('click', e => {
    if (e.pointerType !== 'touch' || matchMedia('(forced-colors:active)').matches) return;
    const el = e.target.closest('button:enabled, a[href], [role="button"]');
    if (!el || el.closest(native)) return;
    reset();
    show(e.clientX,e.clientY,action(el),true);
    tapTimer = setTimeout(reset,550);
  }, true);
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !mouse.matches || e.target.closest(native)) return;
    update(e);
    if (calm.matches) return;
    label.animate([{rotate:'0deg'},{rotate:'-9deg',scale:'.92'},{rotate:'0deg'}],260);
    rings.forEach((ring,i) => {
      ring.getAnimations().forEach(a => a.cancel());
      ring.hidden = false;
      ring.style.left = e.clientX + 'px';
      ring.style.top = e.clientY + 'px';
      ring.animate([{transform:'scale(.12)',opacity:1},{transform:'scale(.56)',opacity:.95},
        {transform:'scale(1)',opacity:0}], {duration:400,delay:i*95,fill:'both',easing:'ease-out'});
    });
  }, true);
});
