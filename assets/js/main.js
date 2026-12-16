/* ==========================================================================
   main.js — boots the page. Each section has its own file; this only
   decides whether motion is on and starts everything in order.
   Motion is off for prefers-reduced-motion or ?motion=off.
   ========================================================================== */
import { initSmooth } from './smooth.js'
import { initHeader } from './header.js'
import { initToasts, initSelect, initReveal } from './ui.js'
import { initBanner } from './banner.js'
import { initWork } from './work.js'
import { initProcess } from './process.js'
import { initLabs, initFooter } from './sections.js'

const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('motion') === 'off'
if (!reduced) root.classList.add('motion')
if (history.scrollRestoration) history.scrollRestoration = 'manual'

const ctx = { reduced }
initSmooth(ctx)
initToasts()
initHeader()
initSelect()
initReveal()
initBanner(ctx)
initWork(ctx)
initProcess(ctx)
initLabs(ctx)
initFooter()

if (location.hash && location.hash !== '#home') {
  const t = document.querySelector(location.hash)
  if (t) requestAnimationFrame(() => window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY))
} else {
  window.scrollTo(0, 0)
}
