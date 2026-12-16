/* ==========================================================================
   work.js — Selected work: stacking cards (Figma build notes).
   Cards are position: sticky (CSS). Here we only work out how far each
   next card has slid up, and shrink + fade the cards underneath:
   scale 1 − 0.04 per covering card, body fades out, the bar stays.
   Works for any number of cards.
   ========================================================================== */
import { scroll } from './smooth.js'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

export function initWork ({ reduced }) {
  const list = document.querySelector('[data-stack]')
  if (!list) return
  const items = [...list.children]
  const cards = items.map((li) => li.querySelector('[data-stack-card]'))
  const bodies = items.map((li) => li.querySelector('[data-stack-body]'))
  let starts = [], ends = [], stickyTops = []
  let last = []

  function measure () {
    const vh = window.innerHeight
    const listTop = list.getBoundingClientRect().top + window.scrollY - currentShift()
    let acc = 0
    starts = []; ends = []; stickyTops = []
    items.forEach((li, i) => {
      const cs = getComputedStyle(li)
      const top = parseFloat(cs.top) || 0
      const natural = listTop + acc
      stickyTops[i] = top
      starts[i] = natural - vh        // card's top enters the viewport
      ends[i] = natural - top         // card has landed on its sticky spot
      acc += li.offsetHeight
    })
    last = []
  }
  // the list itself is not sticky, so its rect is stable; no shift needed
  function currentShift () { return 0 }

  function update (y) {
    const n = items.length
    const p = items.map((_, i) => (i === 0 ? 1 : clamp01((y - starts[i]) / Math.max(1, ends[i] - starts[i]))))
    list.classList.toggle('is-stacking', p[1] > 0.98)
    for (let j = 0; j < n; j++) {
      let d = 0
      for (let i = j + 1; i < n; i++) d += p[i]
      d = Math.min(d, 3)
      const key = d.toFixed(4)
      if (last[j] === key) continue
      last[j] = key
      if (!reduced) cards[j].style.transform = d ? `scale(${(1 - 0.04 * d).toFixed(4)})` : ''
      bodies[j].style.opacity = d ? Math.max(0, 1 - d * 1.6).toFixed(3) : ''
      bodies[j].style.visibility = d >= 0.99 ? 'hidden' : ''
      items[j].toggleAttribute('data-covered', d >= 0.99)
    }
  }

  // Clicking a covered card's bar scrolls back to that card
  items.forEach((li, i) => {
    li.querySelector('[data-stack-bar]').addEventListener('click', () => {
      if (!li.hasAttribute('data-covered')) return
      scroll.to(ends[i] + 2)
    })
  })

  measure()
  window.addEventListener('resize', () => { measure(); update(scroll.y) })
  window.addEventListener('load', () => { measure(); update(scroll.y) })
  scroll.on(update)
}
