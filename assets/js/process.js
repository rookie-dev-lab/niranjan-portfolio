/* ==========================================================================
   process.js — How I work. One pinned board, six beats tied to scroll:
   0 Listen · 1 Think · 2 Design: wireframes + prompt · 3 Design: AI draft
   wipes in · 4 Design: my pass · 5 Handoff.
   A paused GSAP timeline is scrubbed by (smoothed) scroll progress.
   ========================================================================== */
import { scroll } from './smooth.js'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

const BEATS = [
  { at: 0, step: 0, chip: '14 asks', caption: '<strong>Listen.</strong> Asks from users, support and the team land on the board, all at once.' },
  { at: 0.85, step: 1, chip: '14 asks → 3 problems', caption: '<strong>Think.</strong> I group the noise until the real problems show: 14 asks, 3 problems.' },
  { at: 2.15, step: 2, chip: 'Wireframes → prompt', caption: '<strong>Design.</strong> I start with the flow in wireframes, then brief AI right beside it.' },
  { at: 3.0, step: 2, chip: 'AI draft', caption: '<strong>Design.</strong> The AI draft slides in over my wireframe, section by section.' },
  { at: 4.2, step: 2, chip: 'My pass', caption: '<strong>Design.</strong> AI gives the first draft. I make it good: spacing, contrast and words.' },
  { at: 5.35, step: 3, chip: 'Ready for dev ✓', caption: '<strong>Handoff.</strong> Final screens go to dev with redlines, notes and me still in the loop.' },
]
const PROBLEM_POS = [[31, 90], [30, 210], [31, 330]]

export function initProcess ({ reduced }) {
  const section = document.querySelector('[data-process]')
  const gsap = window.gsap
  if (!section || !gsap) return
  const board = section.querySelector('[data-board]')
  const frame = section.querySelector('[data-board-frame]')
  const chip = section.querySelector('[data-board-chip]')
  const caption = section.querySelector('[data-caption]')
  const steps = [...section.querySelectorAll('.stepper__step')]
  const stepLines = [...section.querySelectorAll('.stepper__line span')]
  const q = (s) => [...board.querySelectorAll(s)]

  const asks = q('[data-ask]')
  const clusters = q('[data-cluster]')
  const problems = q('[data-problem]')
  const wire = board.querySelector('[data-wire]')
  const clip = board.querySelector('[data-dash-clip]')
  const ui = board.querySelector('[data-dash-ui]')
  const line = board.querySelector('[data-wipe-line]')
  const chat = board.querySelector('[data-ai-chat]')
  const sel = board.querySelector('[data-pass-select]')
  const cursor = board.querySelector('[data-pass-cursor]')
  const tweaks = q('[data-tweak]')
  const note = board.querySelector('[data-pass-note]')
  const redlines = q('[data-redline]')
  const build = board.querySelector('[data-build-sticky]')

  // ---- scale the 1200 × 600 board into its frame ---------------------------
  function fit () {
    const narrow = window.innerWidth <= 760
    if (narrow) frame.style.height = `${Math.round(600 * frame.clientWidth / 1200)}px`
    else frame.style.height = ''
    const s = Math.min(frame.clientWidth / 1200, frame.clientHeight / 600)
    board.style.setProperty('--s', Math.max(0.2, s).toFixed(4))
    // keep the caption right under the board
    caption.style.marginTop = `${Math.round(600 * s - frame.clientHeight + 12)}px`
  }

  // ---- timeline -------------------------------------------------------------
  const parse = (el, k) => el.dataset[k].split(',').map(Number)
  asks.forEach((el) => { const [x, y, r] = parse(el, 'a'); gsap.set(el, { x, y, rotation: r }) })
  gsap.set(clusters, { autoAlpha: 0, scale: 0.97, transformOrigin: '50% 50%' })
  gsap.set(problems, { autoAlpha: 0, scale: 0.7 })
  gsap.set(wire, { autoAlpha: 0, y: 16 })
  gsap.set(clip, { x: -940, autoAlpha: 0 }); gsap.set(ui, { x: 940 })
  gsap.set(line, { x: 220, autoAlpha: 0 })
  gsap.set(chat, { autoAlpha: 0, scale: 0.92, y: 12 })
  gsap.set([sel, cursor, note], { autoAlpha: 0 })
  gsap.set(cursor, { x: 180, y: 190 })
  gsap.set(tweaks, { autoAlpha: 0, y: 10 })
  gsap.set(redlines.filter((r) => r.classList.contains('redline--h')), { scaleX: 0, transformOrigin: '0 50%' })
  gsap.set(redlines.filter((r) => r.classList.contains('redline--v')), { scaleY: 0, transformOrigin: '50% 0' })
  gsap.set(build, { autoAlpha: 0, x: -40, rotation: -8 })

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 1 } })
  tl.addLabel('listen', 0)
  // 1 · Think: asks move into three clusters
  tl.to(clusters, { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.08 }, 0.35)
  asks.forEach((el, i) => {
    const [x, y, r] = parse(el, 'b')
    tl.to(el, { x, y, rotation: r, duration: 0.9 }, 0.3 + (i % 7) * 0.025)
  })
  // 2 · Design 3a: clusters fold into 3 problems, wireframe + AI chat
  asks.forEach((el, i) => {
    const [x, y] = PROBLEM_POS[+el.dataset.p]
    tl.to(el, { x, y, rotation: 0, scale: 0.85, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 1.6 + (i % 5) * 0.03)
  })
  tl.to(clusters, { autoAlpha: 0, scale: 0.98, duration: 0.4 }, 1.6)
  tl.to(problems, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.08 }, 2.05)
  tl.to(wire, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 2.0)
  tl.to(chat, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' }, 2.35)
  // 3 · Design 3b: AI draft wipes in over the wireframe
  tl.to(chat, { autoAlpha: 0, scale: 0.95, y: 8, duration: 0.3, ease: 'power2.in' }, 3.0)
  tl.to(line, { autoAlpha: 1, duration: 0.15 }, 3.05)
  tl.set(clip, { autoAlpha: 1 }, 3.08)
  tl.to(clip, { x: 0, duration: 1, ease: 'power1.inOut' }, 3.1)
  tl.to(ui, { x: 0, duration: 1, ease: 'power1.inOut' }, 3.1)
  tl.to(line, { x: 1160, duration: 1, ease: 'power1.inOut' }, 3.1)
  tl.to(line, { autoAlpha: 0, duration: 0.2 }, 4.05)
  tl.set(wire, { autoAlpha: 0 }, 4.12)
  // 4 · Design 3c: my pass
  tl.to(sel, { autoAlpha: 1, duration: 0.25 }, 4.3)
  tl.to(cursor, { autoAlpha: 1, x: 857, y: 236, duration: 0.6, ease: 'power3.out' }, 4.2)
  tl.to(tweaks, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.12, ease: 'back.out(1.6)' }, 4.45)
  tl.to(note, { autoAlpha: 1, duration: 0.35 }, 4.8)
  // 5 · Handoff
  tl.to([sel, cursor, note, ...tweaks], { autoAlpha: 0, duration: 0.3 }, 5.3)
  tl.to(redlines, { scaleX: 1, scaleY: 1, duration: 0.6, stagger: 0.12, ease: 'power2.out' }, 5.45)
  tl.to(build, { autoAlpha: 1, x: 0, rotation: -2, duration: 0.6, ease: 'back.out(1.4)' }, 5.6)
  tl.to({}, { duration: 0.4 }, 6.2) // hold at the end
  const total = tl.duration()

  // ---- beats → stepper, chip, caption --------------------------------------
  let beat = -1
  function setBeat (b) {
    if (b === beat) return
    beat = b
    const B = BEATS[b]
    board.dataset.state = b
    chip.textContent = B.chip
    steps.forEach((s, i) => { s.classList.toggle('is-active', i === B.step); s.classList.toggle('is-done', i < B.step) })
    caption.style.opacity = '0'
    clearTimeout(setBeat.t)
    setBeat.t = setTimeout(() => { caption.innerHTML = B.caption; caption.style.opacity = '' }, 160)
  }

  // ---- scroll → time (with a little smoothing) ------------------------------
  let top = 0, len = 1, target = 0, time = 0, running = false
  function measure () {
    top = section.getBoundingClientRect().top + window.scrollY
    len = Math.max(1, section.offsetHeight - window.innerHeight)
    fit()
  }
  function apply (t) {
    tl.time(t)
    let b = 0
    for (let i = 0; i < BEATS.length; i++) if (t >= BEATS[i].at) b = i
    setBeat(b)
    board.classList.toggle('is-polished', t >= 4.5)
    stepLines[0].style.setProperty('--p', clamp01((t - 0.3) / 0.9).toFixed(3))
    stepLines[1].style.setProperty('--p', clamp01((t - 1.6) / 0.9).toFixed(3))
    stepLines[2].style.setProperty('--p', clamp01((t - 4.9) / 0.6).toFixed(3))
  }
  function tick () {
    const d = target - time
    if (Math.abs(d) < 0.0005) { time = target; apply(time); running = false; return }
    time += d * (reduced ? 1 : 0.14)
    apply(time)
    requestAnimationFrame(tick)
  }
  scroll.on((y) => {
    target = clamp01((y - top) / len) * total
    if (!running) { running = true; requestAnimationFrame(tick) }
  })

  measure()
  window.addEventListener('resize', () => { measure(); scroll.refresh() })
  window.addEventListener('load', measure)
  apply(0)
}
