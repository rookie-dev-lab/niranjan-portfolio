// Character wall on an inner page. All pictures fill one screen. The open one is a big square;
// its row gets taller, its neighbours get narrower, and the other rows get lower, so nothing is covered.
const wall = document.querySelector('.wall');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const GAP = 6;
const tiles = [...wall.children].map((node, index) => ({node, button:node.firstElementChild, index, open:0, speed:0}));

const frame = document.createElement('li');
frame.className = 'wall-frame is-in';
frame.setAttribute('aria-hidden', 'true');
frame.innerHTML = '<i></i><i></i><i></i><i></i>';

let width, height, rows, big;
let current = -1;
function layout() {
  width = wall.clientWidth;
  height = wall.clientHeight;
  const shape = width / height;
  const count = shape > 2.6 ? 2 : shape > 1.15 ? 3 : 5;
  // Rows of equal length. The middle rows take the difference: 21 is 7 7 7, 20 is 7 6 7.
  const lengths = Array(count).fill(Math.floor(tiles.length / count));
  const middle = (count - 1) / 2;
  const order = lengths.map((_, i) => i).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  let left = tiles.length % count;
  if (left > count / 2) order.reverse();
  for (const row of order) if (left-- > 0) lengths[row]++;
  let next = 0;
  rows = lengths.map(length => tiles.slice(next, next += length));
  big = Math.min(height * (count === 2 ? .8 : count === 3 ? .67 : .38), width * .57);
  draw();
}
function draw() {
  const rowHeight = (height - GAP * (rows.length - 1)) / rows.length;
  const opens = rows.map(row => row.reduce((sum, tile) => sum + tile.open, 0));
  const all = opens.reduce((sum, open) => sum + open, 0);
  let y = 0;
  rows.forEach((row, r) => {
    const h = rowHeight + (big - rowHeight) * (opens[r] - (all - opens[r]) / (rows.length - 1));
    const tileWidth = (width - GAP * (row.length - 1)) / row.length;
    let x = 0;
    for (const tile of row) {
      const w = tileWidth + (big - tileWidth) * (tile.open - (opens[r] - tile.open) / (row.length - 1));
      place(tile.node, x, y, w, h);
      if (tile.index === current) place(frame, x - 1, y - 1, w + 2, h + 2);
      x += w + GAP;
    }
    y += h + GAP;
  });
  frame.hidden = current < 0;
}
function place(node, x, y, w, h) {
  node.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;animation-delay:${node.style.animationDelay || '0s'}`;
}

// Movement: a spring per picture, so a new choice can interrupt the last one.
let moving = 0, last = 0;
function step(now) {
  let time = Math.min(.05, (now - last) / 1000);
  last = now;
  let busy = false;
  for (; time > 0; time -= 1 / 240) {
    for (const tile of tiles) {
      const target = tile.index === current ? 1 : 0;
      tile.speed += ((target - tile.open) * 190 - tile.speed * 27) / 240;
      tile.open += tile.speed / 240;
    }
  }
  for (const tile of tiles) {
    const target = tile.index === current ? 1 : 0;
    if (Math.abs(target - tile.open) + Math.abs(tile.speed) > .002) busy = true;
    else { tile.open = target; tile.speed = 0; }
  }
  draw();
  moving = busy ? requestAnimationFrame(step) : 0;
}
function open(index) {
  if (index === current) return;
  current = index;
  tiles.forEach(tile => tile.button.setAttribute('aria-expanded', tile.index === current));
  if (reduced.matches) {
    tiles.forEach(tile => { tile.open = tile.index === current ? 1 : 0; tile.speed = 0; });
    draw();
  } else if (!moving) {
    last = performance.now();
    moving = requestAnimationFrame(step);
  }
}

// With nobody touching it, the wall opens its characters one by one.
let timer, turn = 0, touched = false;
function rest(delay = 2500) {
  clearTimeout(timer);
  if (touched || reduced.matches) return;
  timer = setTimeout(() => {
    if (!document.hidden) { open(turn); turn = (turn + 1) % tiles.length; }
    rest(1900);
  }, delay);
}
function take(index) {
  clearTimeout(timer);
  if (index >= 0) turn = (index + 1) % tiles.length;
  open(index);
}

// The mouse picks by the resting grid. The open picture always covers its own resting cell, so it cannot flicker.
wall.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const box = wall.getBoundingClientRect();
  const at = (place, size, count) => Math.max(0, Math.min(count - 1, Math.floor(place / size * count)));
  const row = rows[at(event.clientY - box.top, box.height, rows.length)];
  take(row[at(event.clientX - box.left, box.width, row.length)].index);
});
wall.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  open(-1);
  rest();
});
let pointer = '';
wall.addEventListener('pointerdown', event => { pointer = event.pointerType; });
wall.addEventListener('click', event => {
  const tile = tiles.find(tile => tile.button === event.target.closest('button'));
  if (!tile || event.detail && pointer === 'mouse') return;
  touched = true;
  take(tile.index === current ? -1 : tile.index);
});
wall.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) take(tiles.findIndex(tile => tile.button === event.target));
});
wall.addEventListener('focusout', event => {
  if (event.target.matches(':focus-visible') || wall.contains(event.relatedTarget)) return;
  if (!touched) { open(-1); rest(); }
});
reduced.addEventListener('change', () => {
  if (reduced.matches) { clearTimeout(timer); open(-1); } else rest();
});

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
new ResizeObserver(layout).observe(wall);
wall.append(frame);

// The characters come in one after another, each when its picture is ready.
const start = performance.now();
Promise.all(tiles.map(tile => {
  tile.node.style.animationDelay = '0s';
  const picture = tile.button.firstElementChild;
  return picture.decode().catch(() => {}).then(() => {
    const wait = Math.max(0, 260 + tile.index * 45 - (performance.now() - start));
    tile.node.style.animationDelay = (reduced.matches ? 0 : wait) + 'ms';
    tile.node.classList.add('is-in');
  });
})).then(() => rest(2200));
