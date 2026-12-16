/* ==========================================================================
   ui.js — small shared behaviours: toast, copy to clipboard,
   the canvas-style selection box on hover, and reveal-on-enter.
   ========================================================================== */

// ---- Toast -------------------------------------------------------------------
let toastTimer
export function toast (msg) {
  const el = document.querySelector('[data-toast-el]')
  if (!el) return
  el.textContent = msg
  el.classList.add('is-on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200)
}

export function initToasts () {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toast]')
    if (t) { e.preventDefault(); toast(t.dataset.toast) }
    const c = e.target.closest('[data-copy]')
    if (c) {
      const text = c.dataset.copy
      const done = () => toast('Email copied')
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => { location.href = `mailto:${text}` })
      else location.href = `mailto:${text}`
    }
  })
}

// ---- Selection box on hover ----------------------------------------------------
// [data-select]            → "W × H"
// [data-select="text"]     → "Text · W × H"
// [data-select="anything"] → that label
// [data-redline-to="sel"]  → also measures the gap to that element
export function initSelect () {
  const overlay = document.querySelector('[data-sel-overlay]')
  const tag = overlay?.querySelector('[data-sel-tag]')
  const red = document.querySelector('[data-redline-overlay]')
  const redVal = red?.querySelector('[data-redline-val]')
  if (!overlay || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
  let active = null, raf = 0

  function place () {
    if (!active) return
    const r = active.getBoundingClientRect()
    const inside = active.dataset.selectTag === 'in' // header menu: tag sits on the box's top edge (UI Kit option C)
    const pad = inside ? 0 : 4
    overlay.style.transform = `translate3d(${r.left - pad}px, ${r.top - pad}px, 0)`
    overlay.style.width = `${r.width + pad * 2}px`
    overlay.style.height = `${r.height + pad * 2}px`
    const w = Math.round(r.width), h = Math.round(r.height)
    const v = active.dataset.select
    tag.textContent = v === '' ? `${w} × ${h}` : v === 'text' ? `Text · ${w} × ${h}` : v
    overlay.classList.toggle('tag-top', !inside && v !== '' && v !== 'text')
    overlay.classList.toggle('tag-in', inside)

    const toSel = active.dataset.redlineTo
    if (toSel && red) {
      const other = document.querySelector(toSel)?.getBoundingClientRect()
      if (other) {
        const left = active.dataset.redlineSide === 'right'
        const a = left ? r.right : other.right
        const b = left ? other.left : r.left
        const gap = Math.round(b - a)
        red.style.transform = `translate3d(${a}px, ${r.top + r.height / 2 - 5}px, 0)`
        red.style.width = `${Math.max(0, gap)}px`
        redVal.textContent = gap
        red.classList.toggle('is-on', gap > 8)
      }
    }
    raf = requestAnimationFrame(place)
  }

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return
    const el = e.target.closest('[data-select]')
    if (el === active) return
    active = el
    cancelAnimationFrame(raf)
    if (!el) { overlay.classList.remove('is-on'); red?.classList.remove('is-on'); return }
    overlay.classList.add('is-on')
    if (!el.dataset.redlineTo) red?.classList.remove('is-on')
    place()
  })
  document.addEventListener('pointerleave', () => { active = null; overlay.classList.remove('is-on'); red?.classList.remove('is-on') })
}

// ---- Reveal on enter -----------------------------------------------------------
export function initReveal () {
  const els = [...document.querySelectorAll('[data-reveal], .intro__line, [data-footer-name]')]
  // stagger siblings: each reveal gets --d by its order among revealed siblings
  const groups = new Map()
  for (const el of els) {
    const p = el.parentElement
    const n = groups.get(p) || 0
    el.style.setProperty('--d', `${n * 90}ms`)
    groups.set(p, n + 1)
  }
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 })
  els.forEach((e) => io.observe(e))
}
