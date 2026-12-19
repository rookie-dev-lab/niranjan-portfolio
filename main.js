{
  const studio = document.getElementById('labs');
  if(studio?.classList.contains('studio')) {
  const grid = studio.querySelector('.st-grid');
  const count = studio.querySelector('.st-count span');
  function fitStudio(){
    studio.style.setProperty('--scale', studio.clientWidth / 1200);
    const center = grid.scrollLeft + grid.clientWidth / 2;
    let index = Math.floor(center / (grid.firstElementChild.offsetWidth + 12));
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2) index = 5;
    count.textContent = (index + 1) + ' / 6';
  }
  fitStudio();
  new ResizeObserver(fitStudio).observe(studio);
  grid.addEventListener('scroll',fitStudio,{passive:true});
  function cycle(panel,controls,views,current,delay){
    const buttons = [...studio.querySelectorAll(controls)];
    const slides = [...studio.querySelectorAll(views)];
    const card = studio.querySelector(panel);
    let manual = false, visible = false;
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{threshold:.45}).observe(card);
    function show(index){
      current = (index + slides.length) % slides.length;
      slides.forEach((el,i)=>{el.hidden=i!==current;buttons[i].setAttribute('aria-pressed',i===current)});
    }
    buttons.forEach((el,i)=>{
      el.dataset.label=el.textContent.trim().slice(2);
      el.onclick=()=>{manual=true;show(i)};
    });
    card.querySelectorAll('.st-nav button:first-child,.st-nav button:last-child').forEach((el,i)=>{
      el.onclick=()=>{manual=true;show(current+(i?1:-1))};
    });
    setInterval(()=>{
      if(visible && !manual && !document.hidden && !card.matches(':hover,:focus-within') && !matchMedia('(prefers-reduced-motion: reduce)').matches) show(current+1);
    },delay);
  }
  cycle('.st-products','.st-nav button:not(:first-child):not(:last-child)','.st-preview > div',1,4500);
  cycle('.st-site','.st-steps button','.st-window > :not(:first-child)',3,4000);
  const kit=studio.querySelector('.st-kit');
  const colors=kit.querySelectorAll('button');
  colors.forEach(button=>button.onclick=()=>{
    colors.forEach(b=>b.setAttribute('aria-pressed',b===button));
    kit.style.setProperty('--accent',button.style.getPropertyValue('--swatch'));
    kit.querySelector('code').textContent='accent = '+button.getAttribute('aria-label');
  });
  const slider=studio.querySelector('.st-face input');
  slider.oninput=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%');
}
}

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
