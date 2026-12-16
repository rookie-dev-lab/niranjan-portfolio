// Shared controls
const pick = selector => document.querySelector(selector);
function choices(selector, onSelect) {
  const buttons = [...document.querySelectorAll(selector)];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    onSelect(index, button);
  }));
}

const menu = pick('#menu');
const toggle = pick('.toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function currentPage() {
  for (const link of menu.querySelectorAll('a')) {
    if (link.hash === (location.hash || '#home')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', currentPage);
currentPage();

// Home
choices('[data-project]', (index, button) => {
  const title = button.dataset.project;
  pick('.work h3').textContent = title;
  pick('.cover').textContent = title + ' · cover';
  pick('.cover').style.backgroundColor = 'var(--color-highlight-' + ['blue','green','yellow','pink'][index] + ')';
});

const captions = [
  pick('figcaption').textContent,
  'Think. I group the noise until the real problems show: 14 asks, 3 problems.',
  'Design. AI gives the first draft. I make it good: spacing, contrast and words.',
  'Handoff. Final screens go to dev with redlines, notes and me still in the loop.'
];
choices('.steps button', index => {
  const image = pick('figure img');
  pick('.board').hidden = index !== 0;
  image.hidden = index === 0;
  if (index) {
    image.src = 'assets/step-' + index + '.png';
    image.alt = ['','Sticky notes grouped into three problems','Revised analytics dashboard','Dashboard with developer annotations'][index];
  }
  pick('figcaption').textContent = captions[index];
});

choices('.variants button', (index, button) => {
  const image = pick('.demo img');
  image.src = ['assets/portrait.png','assets/img/avatar-specs.webp','assets/img/avatar-ai.webp'][index];
  image.alt = button.textContent + ' avatar';
});

pick('.address button').onclick = async event => {
  const address = event.currentTarget;
  const status = pick('.message [role=status]');
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'EMAIL COPIED';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'EMAIL SELECTED — USE COPY';
  }
};
