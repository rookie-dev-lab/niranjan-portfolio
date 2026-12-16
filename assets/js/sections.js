/* ==========================================================================
   sections.js — Labs look switcher and the footer (local time, back to top).
   ========================================================================== */
import { scroll } from './smooth.js'

// ---- 05 Labs: Base / Smile / AI ----------------------------------------------
export function initLabs ({ reduced }) {
  const sw = document.querySelector('[data-look-switch]')
  if (!sw) return
  const btns = [...sw.querySelectorAll('[data-look]')]
  const imgs = [...document.querySelectorAll('[data-look-img]')]
  let i = 0, auto = !reduced, timer = 0

  function show (n, focus) {
    i = (n + btns.length) % btns.length
    btns.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1 })
    imgs.forEach((im) => im.classList.toggle('is-on', im.dataset.lookImg === btns[i].dataset.look))
    if (focus) btns[i].focus()
  }
  btns.forEach((b, k) => b.addEventListener('click', () => { auto = false; show(k) }))
  sw.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); auto = false; show(i + 1, true) }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); auto = false; show(i - 1, true) }
  })
  show(0)
  new IntersectionObserver(([e]) => {
    clearInterval(timer)
    if (e.isIntersecting && auto) timer = setInterval(() => auto ? show(i + 1) : clearInterval(timer), 2600)
  }, { threshold: 0.4 }).observe(sw.closest('.demo-card'))
}

// ---- 07 Footer -------------------------------------------------------------------
export function initFooter () {
  const time = document.querySelector('[data-local-time]')
  const dot = document.querySelector('[data-status-dot]')
  if (time) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })
    const tick = () => {
      const now = new Date()
      const hm = fmt.format(now)
      const h = +hm.slice(0, 2)
      const awake = h >= 9 && h < 23
      time.textContent = `Mangalore · ${hm} IST · ${awake ? 'Online' : 'Asleep'}`
      dot?.classList.toggle('is-away', !awake)
    }
    tick()
    setInterval(tick, 20000)
  }
  document.querySelectorAll('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation()
    scroll.to(0, { duration: 2.2 })
  }))
}
