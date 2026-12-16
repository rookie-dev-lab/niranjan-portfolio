/* ==========================================================================
   banner.js — the pinned 3-screen banner.
   Scroll progress (0 → 1) becomes a "screen position" 0 → 2 with holds:
     hold 1 · move to 2 · hold 2 · move to 3 · hold 3
   The avatar glides between Figma positions, does one full turn per move,
   smiles (screen 2) and gets AI props (screen 3). Glasses stay on throughout. Text lines leave
   upward and the next lines rise in through masks.
   ========================================================================== */
import { scroll } from './smooth.js'

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const smooth = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t

// progress → screen position (0..2)
const MOVES = [[0.14, 0.44], [0.56, 0.86]]
function toPos (p) {
  if (p <= MOVES[0][0]) return 0
  if (p < MOVES[0][1]) return easeInOut((p - MOVES[0][0]) / (MOVES[0][1] - MOVES[0][0]))
  if (p <= MOVES[1][0]) return 1
  if (p < MOVES[1][1]) return 1 + easeInOut((p - MOVES[1][0]) / (MOVES[1][1] - MOVES[1][0]))
  return 2
}

const LABELS = ['◇ Niranjan / Base', '◇ Niranjan / Next-gen', '◇ Niranjan / AI']
const REST_YAW = [0, 0.42, -0.42] // turn toward the text on screens 2 and 3

export function initBanner ({ reduced }) {
  const section = document.querySelector('[data-banner]')
  if (!section) return
  const stage = section.querySelector('[data-banner-stage]')
  const box = section.querySelector('[data-avatar]')
  const canvas = section.querySelector('[data-avatar-canvas]')
  const hit = section.querySelector('[data-avatar-hit]')
  const note = section.querySelector('.banner__note')
  const screens = [...section.querySelectorAll('[data-screen]')]
  const lines = screens.map((s) => [...s.querySelectorAll('.mask__in')])
  const root = document.documentElement

  let W = 0, H = 0, av = 0, portrait = false
  let sectionTop = 0, sectionLen = 1
  let pos = 0
  let avatar = null
  let visible = true
  let introDone = false

  function measure () {
    W = stage.clientWidth; H = stage.clientHeight
    portrait = W <= 760 || W / H < 0.8
    av = box.offsetWidth
    const r = section.getBoundingClientRect()
    sectionTop = r.top + window.scrollY
    sectionLen = Math.max(1, section.offsetHeight - H)
    avatar?.size()
  }

  // Avatar box (top-left) for each screen, from Figma at 1440 × 900
  function layout (i) {
    if (portrait) {
      const top = H - av
      const cx = [0.5, 0.4, 0.6][i] * W
      return { x: cx - av / 2, y: top + (i ? av * 0.04 : 0) }
    }
    const cx = [0.5, 0.2153, 0.8][i] * W
    const y = i === 0 ? H - av : H - av + av * 0.0625
    return { x: cx - av / 2, y }
  }

  function render () {
    // Avatar position between screens
    const i = Math.min(1, Math.floor(pos))
    const f = pos - i
    const a = layout(i), b = layout(Math.min(2, i + 1))
    const lift = Math.sin(f * Math.PI) * av * 0.05 // small hop mid-move
    const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f) - lift
    box.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`

    if (avatar) {
      avatar.setLook(pos)
      const rest = lerp(REST_YAW[i], REST_YAW[Math.min(2, i + 1)], smooth(f))
      avatar.setYaw(pos * Math.PI * 2 + rest)
    }
    const nearest = Math.round(pos)
    if (hit.dataset.select !== LABELS[nearest]) hit.dataset.select = LABELS[nearest]

    // Text: screen k is fully in at pos = k. It leaves over (k, k+0.5)
    // and the next one arrives over (k+0.5, k+1). Lines are staggered.
    if (introDone) {
      lines.forEach((ls, k) => {
        const n = ls.length
        ls.forEach((el, j) => {
          const st = j * 0.1
          let y
          if (pos >= k) {
            const out = clamp01((pos - k - st * 0.5) / 0.42)
            y = -110 * smooth(out)
          } else {
            const inn = clamp01((pos - (k - 0.5) - (n - 1 - j) * 0.0 - st * 0.5) / 0.42)
            y = 110 * (1 - smooth(inn))
          }
          el.style.transform = y === 0 ? 'none' : `translate3d(0, ${y.toFixed(2)}%, 0)`
        })
        const on = Math.abs(pos - k) < 0.5
        screens[k].setAttribute('aria-hidden', on ? 'false' : 'true')
        screens[k].style.visibility = Math.abs(pos - k) < 1 ? 'visible' : 'hidden'
      })
    }
    note.classList.toggle('is-in', introDone && pos < 0.12)
  }

  function onScroll (y) {
    const p = clamp01((y - sectionTop) / sectionLen)
    const next = toPos(p)
    if (next !== pos) { pos = next; render() }
  }

  // ---- pointer: head follows cursor, drag to turn --------------------------
  let dragX = null
  window.addEventListener('pointermove', (e) => {
    if (!avatar || e.pointerType !== 'mouse') return
    const r = box.getBoundingClientRect()
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4
    avatar.setPointer(Math.max(-1, Math.min(1, (e.clientX - cx) / (W * 0.5))), Math.max(-1, Math.min(1, (e.clientY - cy) / (H * 0.5))))
    if (dragX !== null) { avatar.dragBy(((e.clientX - dragX) / r.width) * Math.PI * 2); dragX = e.clientX }
  }, { passive: true })
  hit.addEventListener('pointerdown', (e) => {
    if (!avatar || e.pointerType !== 'mouse') return
    dragX = e.clientX; avatar.dragStart(); hit.setPointerCapture(e.pointerId)
  })
  const endDrag = () => { if (dragX !== null) { dragX = null; avatar?.dragEnd() } }
  hit.addEventListener('pointerup', endDrag)
  hit.addEventListener('pointercancel', endDrag)

  // ---- boot ----------------------------------------------------------------
  measure()
  window.addEventListener('resize', () => { measure(); render() })
  scroll.on(onScroll)
  render()

  // first-screen words rise in, then scroll takes over
  requestAnimationFrame(() => {
    root.classList.add('is-loaded')
    setTimeout(() => {
      introDone = true
      root.classList.add('is-scrolling-banner')
      render()
    }, reduced ? 0 : 1300)
  })

  new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '100px' }).observe(section)

  // WebGL avatar (lazy: module + model load in parallel with the page)
  const hasGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()
  if (!hasGL) { root.classList.add('no-webgl'); return }
  import('./avatar.js').then(({ createAvatar }) => createAvatar(canvas)).then((a) => {
    avatar = a
    measure(); render()
    const loop = (now) => {
      if (visible && !document.hidden) avatar.frame(now)
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
    requestAnimationFrame(() => canvas.classList.add('is-ready'))
  }).catch((err) => {
    console.warn('Avatar failed to load', err)
    root.classList.add('no-webgl')
  })
}
