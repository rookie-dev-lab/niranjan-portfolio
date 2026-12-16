/* ==========================================================================
   header.js — smooth anchor links, current-section underline, mobile menu,
   and a random animal for the visitor avatar ("Anonymous Otter (you)").
   ========================================================================== */
import { scroll } from './smooth.js'

const ANIMALS = ['Otter', 'Panda', 'Koala', 'Fox', 'Owl', 'Lynx', 'Quokka', 'Heron']

export function initHeader () {
  const header = document.querySelector('[data-header]')
  if (!header) return
  const toggle = header.querySelector('[data-menu-toggle]')
  const sheet = document.querySelector('[data-mobile-menu]')
  const navLinks = [...document.querySelectorAll('[data-nav]')]

  // visitor name
  const name = document.querySelector('[data-visitor-name]')
  if (name) {
    // "Anonymous " hides on narrow desktops so the tag never covers the menu
    const anon = document.createElement('span')
    anon.className = 'name-tag__anon'
    anon.textContent = 'Anonymous '
    name.replaceChildren(anon, `${ANIMALS[Math.floor(Math.random() * ANIMALS.length)]} (you)`)
  }

  // smooth anchors
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a || a.hasAttribute('data-toast')) return
    const id = a.getAttribute('href')
    if (id === '#') return
    const target = id === '#home' ? 0 : document.querySelector(id)
    if (target === null) return
    e.preventDefault()
    closeMenu()
    scroll.to(target, { offset: id === '#contact' || id === '#home' ? 0 : -16 })
    history.replaceState(null, '', id)
  })

  // mobile menu
  function closeMenu () {
    if (!sheet || sheet.hidden) return
    sheet.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
  }
  toggle?.addEventListener('click', () => {
    const open = sheet.hidden
    sheet.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu() })

  // current section → underline
  const map = [
    ['home', '#home'], ['home', '.intro'], ['work', '#work'], ['work', '#process'],
    ['labs', '#labs'], ['about', '#about'], ['contact', '#contact'],
  ].map(([key, sel]) => [key, document.querySelector(sel)]).filter(([, el]) => el)
  let current = ''
  let tops = [], maxY = 0
  // measure once (and on resize) so scrolling never forces a layout read
  function measure () {
    tops = map.map(([k, el]) => [k, el.getBoundingClientRect().top + window.scrollY])
    maxY = document.documentElement.scrollHeight - window.innerHeight
  }
  function spy (y) {
    const line = y + window.innerHeight * 0.4
    let key = 'home'
    for (const [k, t] of tops) if (t <= line) key = k
    if (maxY - y < 40) key = 'contact'
    if (key === current) return
    current = key
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === key))
  }
  measure()
  window.addEventListener('resize', () => { measure(); spy(scroll.y) })
  window.addEventListener('load', () => { measure(); spy(scroll.y) })
  scroll.on(spy)
}
