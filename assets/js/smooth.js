/* ==========================================================================
   smooth.js — one scroll source for the whole page.
   Lenis smooths the wheel; every scroll-driven effect subscribes here and
   gets the same y on the same frame (GSAP's ticker drives Lenis).
   Reduced motion → native scroll, same API.
   ========================================================================== */
const subs = new Set()
let lenis = null
let lastY = -1

function emit (y) {
  if (y === lastY) return
  lastY = y
  for (const fn of subs) fn(y)
}

export const scroll = {
  get y () { return lenis ? lenis.scroll : window.scrollY },
  on (fn) { subs.add(fn); fn(this.y); return () => subs.delete(fn) },
  refresh () { lastY = -1; emit(this.y) },
  to (target, opts = {}) {
    if (lenis) { lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts }); return }
    const y = typeof target === 'number' ? target : (target.getBoundingClientRect().top + window.scrollY + (opts.offset || 0))
    window.scrollTo({ top: y, behavior: opts.immediate ? 'auto' : 'smooth' })
  },
  stop () { lenis?.stop() },
  start () { lenis?.start() },
}

export function initSmooth ({ reduced }) {
  const gsap = window.gsap
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false })
    lenis.on('scroll', () => { emit(lenis.scroll); window.ScrollTrigger?.update() })
    if (gsap) {
      gsap.ticker.add((t) => lenis.raf(t * 1000))
      gsap.ticker.lagSmoothing(0)
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf) }
      requestAnimationFrame(raf)
    }
  } else {
    window.addEventListener('scroll', () => emit(window.scrollY), { passive: true })
  }
  window.addEventListener('resize', () => scroll.refresh())
}
