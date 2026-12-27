// Character wall on an inner page. Every picture is always a whole square, never cropped.
// At rest they are all small, in reading order. The open one takes 3 × 3 cells and the rest one cell each:
// 20 pictures then fill 7 × 4 or 4 × 7 exactly. Only the pictures in its way move, into free cells.
const main = document.querySelector('.present');
const head = main.querySelector('.all-head');
const wall = main.querySelector('.wall');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const GAP = 6;
const BIG = 3;
const tiles = [...wall.children].map((node, index) => ({node, button:node.firstElementChild, index, now:null, speed:[0, 0, 0]}));

const frame = document.createElement('li');
frame.className = 'wall-frame is-in';
frame.setAttribute('aria-hidden', 'true');
frame.innerHTML = '<i></i><i></i><i></i><i></i>';

let columns = 0, lines = 0, cell = 0;
let current = -1; // the open picture, or none
let block = null; // its top left cell
const inside = (column, line, b = block) => !!b && column >= b.column && column < b.column + BIG && line >= b.line && line < b.line + BIG;

function layout() {
  const style = getComputedStyle(main);
  const width = main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = main.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - head.offsetHeight - parseFloat(getComputedStyle(head).marginBottom);
  // Fewest empty cells first, then the biggest pictures.
  let best;
  const needed = tiles.length - 1 + BIG * BIG;
  for (let c = BIG; c <= needed / BIG; c++) {
    const l = Math.max(BIG, Math.ceil(needed / c));
    const size = Math.min((width - GAP * (c - 1)) / c, (height - GAP * (l - 1)) / l);
    const empty = c * l - needed;
    if (!best || empty < best.empty || empty === best.empty && size > best.size) best = {c, l, size, empty};
  }
  cell = best.size;
  if (best.c !== columns || best.l !== lines) {
    columns = best.c;
    lines = best.l;
    current = -1;
    block = null;
    tiles.forEach(home);
  }
  main.style.setProperty('--wall', columns * cell + (columns - 1) * GAP + 'px');
  wall.style.height = lines * cell + (lines - 1) * GAP + 'px';
  settle();
}
function home(tile) {
  tile.column = tile.index % columns;
  tile.line = Math.floor(tile.index / columns);
}
const cells = () => Array.from({length:columns * lines}, (_, i) => [i % columns, Math.floor(i / columns)]);
// Where a picture belongs: left, top and size.
function goal(tile) {
  const open = tile.index === current;
  const step = cell + GAP;
  const at = open ? block : tile;
  return [at.column * step, at.line * step, open ? BIG * step - GAP : cell];
}
function draw() {
  for (const {node, now:[x, y, size]} of tiles) place(node, x, y, size);
  frame.hidden = current < 0;
  if (frame.hidden) return;
  const [x, y, size] = tiles[current].now;
  place(frame, x - 1, y - 1, size + 2);
}
function place({style}, x, y, size) {
  style.left = x + 'px';
  style.top = y + 'px';
  style.width = style.height = size + 'px';
}

// Movement: a spring per picture, so a new choice can interrupt the last one.
let moving = 0, last = 0;
function step(now) {
  const time = Math.min(.05, (now - last) / 1000);
  last = now;
  let busy = false;
  for (const tile of tiles) {
    const target = goal(tile);
    let rest = true;
    for (let i = 0; i < 3; i++) {
      for (let t = time; t > 0; t -= 1 / 240) {
        tile.speed[i] += ((target[i] - tile.now[i]) * 190 - tile.speed[i] * 27) / 240;
        tile.now[i] += tile.speed[i] / 240;
      }
      if (Math.abs(target[i] - tile.now[i]) > .2 || Math.abs(tile.speed[i]) > 4) rest = false;
    }
    if (rest) { tile.now = target; tile.speed = [0, 0, 0]; } else busy = true;
  }
  draw();
  moving = busy ? requestAnimationFrame(step) : 0;
}
// Go to the new places at once, or with the springs.
function settle() {
  tiles.forEach(tile => { tile.now = goal(tile); tile.speed = [0, 0, 0]; });
  draw();
}
function go() {
  tiles.forEach(tile => tile.button.setAttribute('aria-expanded', tile.index === current));
  if (reduced.matches) settle();
  else if (!moving) {
    last = performance.now();
    moving = requestAnimationFrame(step);
  }
}
function shut() {
  if (current < 0) return;
  tiles.forEach(tile => {
    tile.node.style.zIndex = tile.index === current ? 2 : 0;
    home(tile);
  });
  current = -1;
  block = null;
  go();
}
function open(index) {
  if (index === current) return;
  const next = tiles[index], before = tiles[current]; // none before when all are small
  const from = block || {column:next.column - 1, line:next.line - 1};
  // The new block holds the picture's own cell and moves as little as possible.
  const near = (value, own, size) => Math.max(0, Math.min(size - BIG, Math.max(own - BIG + 1, Math.min(own, value))));
  const to = {column:near(from.column, next.column, columns), line:near(from.line, next.line, lines)};
  const homeless = tiles.filter(tile => tile !== next && tile !== before && inside(tile.column, tile.line, to));
  const taken = new Set(tiles.filter(tile => tile !== next && tile !== before && !homeless.includes(tile)).map(tile => tile.column + ',' + tile.line));
  const free = cells().filter(([column, line]) => !inside(column, line, to) && !taken.has(column + ',' + line));
  // Each displaced picture takes the nearest free cell; the last open one shrinks into what is left.
  for (const tile of homeless) {
    const distance = ([column, line]) => (column - tile.column) ** 2 + (line - tile.line) ** 2;
    const spot = free.reduce((a, b) => distance(b) < distance(a) ? b : a);
    free.splice(free.indexOf(spot), 1);
    [tile.column, tile.line] = spot;
  }
  if (before) [before.column, before.line] = free[0];
  block = to;
  current = index;
  tiles.forEach(tile => {
    tile.node.style.zIndex = tile === next ? 3 : tile === before ? 2 : homeless.includes(tile) ? 1 : 0;
  });
  go();
}

// Until the visitor does something, the wall opens its characters one by one.
let timer, touched = false;
function play(delay) {
  if (touched || reduced.matches) return;
  timer = setTimeout(() => {
    if (!document.hidden) open((current + 1) % tiles.length);
    play(2400);
  }, delay);
}
function take(index) {
  touched = true;
  clearTimeout(timer);
  if (index < 0) shut(); else open(index);
}

// The mouse picks by cell. The picture it opens always covers that cell, so it cannot flicker.
let waiting, wanted = -1;
wall.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const box = wall.getBoundingClientRect();
  const at = (place, count) => Math.max(0, Math.min(count - 1, Math.floor(place / (cell + GAP))));
  const column = at(event.clientX - box.left, columns), line = at(event.clientY - box.top, lines);
  const tile = inside(column, line) ? tiles[current] : tiles.find(tile => tile.index !== current && tile.column === column && tile.line === line);
  if (!tile || tile.index === wanted) return;
  wanted = tile.index;
  clearTimeout(waiting);
  waiting = setTimeout(() => take(wanted), 60);
});
wall.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  clearTimeout(waiting);
  wanted = -1;
  take(-1);
});
let pointer = '';
wall.addEventListener('pointerdown', event => { pointer = event.pointerType; });
wall.addEventListener('click', event => {
  const tile = tiles.find(tile => tile.button === event.target.closest('button'));
  if (!tile || event.detail && pointer === 'mouse') return;
  take(tile.index === current ? -1 : tile.index);
});
// A tap beside the pictures makes them all small again.
document.addEventListener('click', event => { if (!wall.contains(event.target)) take(-1); });
wall.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) take(tiles.findIndex(tile => tile.button === event.target));
});
wall.addEventListener('focusout', event => {
  if (event.relatedTarget && !wall.contains(event.relatedTarget)) take(-1);
});
reduced.addEventListener('change', () => { if (reduced.matches) clearTimeout(timer); });

// Close: back to the Work page where the visitor left it.
const close = document.querySelector('.present-close');
function leave() {
  let from = '';
  try { from = new URL(document.referrer); } catch {}
  if (from.origin === location.origin && /^\/work(\/|\/index\.html)?$/.test(from.pathname) && history.length > 1) history.back();
  else location.href = close.href;
}
close.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  leave();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('.view-bar.is-open')) leave();
});

wall.classList.add('is-live');
layout();
const watch = new ResizeObserver(layout);
watch.observe(main);
watch.observe(head);

// The characters come in one after another, each when its picture is ready.
const start = performance.now();
Promise.all(tiles.map(tile => {
  tile.node.style.animationDelay = '0s';
  const picture = tile.button.firstElementChild;
  return picture.decode().catch(() => {}).then(() => {
    const wait = Math.max(0, 260 + tile.index * 45 - (performance.now() - start));
    tile.node.style.animationDelay = (reduced.matches ? 0 : wait) + 'ms';
    tile.node.classList.add('is-in');
    if (tile.index === 0) wall.append(frame);
  });
})).then(() => play(2200));
