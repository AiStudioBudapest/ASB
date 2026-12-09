import './styles.css'
import Lenis from 'lenis'
import { initLang, currentLang } from './i18n'

const root = document.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document): T | null => scope.querySelector<T>(sel)
const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document): T[] => Array.from(scope.querySelectorAll<T>(sel))

initLang()

/* ── Sima görgetés (csak egérrel; érintőképernyőn és mozgáscsökkentésnél natív) ── */
let lenis: Lenis | null = null
if (finePointer && !reduce) {
  lenis = new Lenis({ duration: 1.1, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  const tick = (time: number): void => {
    lenis?.raf(time)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function scrollToEl(target: Element | null, instant = false): void {
  if (!target) return
  if (lenis && !instant) lenis.scrollTo(target as HTMLElement, { offset: -70, duration: 1.5 })
  else target.scrollIntoView({ behavior: reduce || instant ? 'auto' : 'smooth', block: 'start' })
}

/* ── Fejléc: görgetésre „ragad”, aktív pont, mobil menü ──────────────────────── */
const nav = $('#nav')
const burger = $<HTMLButtonElement>('#burger')
const mnav = $('#mnav')
let menuOpen = false

function setMenu(open: boolean): void {
  if (!nav || !burger || !mnav || open === menuOpen) return
  menuOpen = open
  burger.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('is-open', open)
  if (open) {
    mnav.hidden = false
    requestAnimationFrame(() => requestAnimationFrame(() => mnav.classList.add('is-open')))
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    $<HTMLAnchorElement>('a', mnav)?.focus({ preventScroll: true })
  } else {
    mnav.classList.remove('is-open')
    lenis?.start()
    document.body.style.overflow = ''
    window.setTimeout(() => { if (!menuOpen) mnav.hidden = true }, 760)
  }
}
burger?.addEventListener('click', () => setMenu(!menuOpen))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger?.focus() } })
matchMedia('(min-width: 1000px)').addEventListener('change', (e) => { if (e.matches) setMenu(false) })

// Horgonylinkek: sima ugrás (Lenis), a mobil menü bezárul
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
  const id = a.getAttribute('href') ?? ''
  const target = id === '#top' ? document.body : $(id)
  if (!target) return
  e.preventDefault()
  const wasOpen = menuOpen
  if (wasOpen) setMenu(false)
  window.setTimeout(() => {
    if (id === '#top') { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) }
    else scrollToEl(target)
    history.replaceState(null, '', id)
  }, wasOpen ? 380 : 0)
})

const pills = $$('.pill[data-nav]')
const SECTIONS: Array<{ id: string; pill: string | null; el: HTMLElement | null }> = [
  { id: 'top', pill: 'top', el: $('#top') },
  { id: 'tortenet', pill: 'tortenet', el: $('#tortenet') },
  { id: 'kinalat', pill: 'kinalat', el: $('#kinalat') },
  { id: 'sutes', pill: 'kinalat', el: $('#sutes') },
  { id: 'galeria', pill: 'galeria', el: $('#galeria') },
  { id: 'latogatas', pill: null, el: $('#latogatas') },
]

/* ── Görgetés-figyelő: egy rAF-ciklus, előbb olvas, aztán ír ───────────────── */
const hero = $('.hero')
let ticking = false
let lastPill = ''
function onScroll(): void {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    const y = window.scrollY
    nav?.classList.toggle('is-stuck', y > 24)
    // aktív menüpont
    const probe = y + window.innerHeight * 0.35
    let active: string | null = 'top'
    for (const s of SECTIONS) if (s.el && s.el.offsetTop <= probe) active = s.pill
    const key = active ?? ''
    if (key !== lastPill) {
      lastPill = key
      pills.forEach((p) => p.classList.toggle('is-active', p.dataset.nav === active))
    }
    // a croissant finom elmozdulása a nyitóképernyőn
    if (hero && y < window.innerHeight * 1.2) hero.style.setProperty('--py', String(Math.min(y, 900) * 0.14))
  })
}
window.addEventListener('scroll', onScroll, { passive: true })
window.addEventListener('resize', onScroll, { passive: true })
onScroll()

/* ── Betöltő és bevezető animáció ─────────────────────────────────────────── */
function imgReady(img: HTMLImageElement | null): Promise<void> {
  if (!img || img.complete) return Promise.resolve()
  return new Promise((res) => {
    img.addEventListener('load', () => res(), { once: true })
    img.addEventListener('error', () => res(), { once: true })
  })
}
const intro = $('#intro')
const minWait = new Promise<void>((r) => window.setTimeout(r, reduce ? 0 : 1250))
const cap = new Promise<void>((r) => window.setTimeout(r, 4500))
Promise.race([Promise.all([document.fonts?.ready ?? Promise.resolve(), imgReady($<HTMLImageElement>('.hero__img')), minWait]), cap]).then(() => {
  root.classList.add('is-ready')
  intro?.classList.add('is-out')
  window.setTimeout(() => intro?.remove(), 1300)
  window.setTimeout(() => root.classList.add('is-live'), reduce ? 0 : 2600)
})

/* ── Görgetéses megjelenés ────────────────────────────────────────────────── */
const reveals = $$('.reveal, .reveal-img')
const groups = new Map<Element, number>()
reveals.forEach((el) => {
  const p = el.parentElement as Element
  const i = groups.get(p) ?? 0
  groups.set(p, i + 1)
  el.style.setProperty('--d', `${Math.min(i, 5) * 0.09}s`)
})
if (reduce || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'))
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue
        en.target.classList.add('is-in')
        io.unobserve(en.target)
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  )
  reveals.forEach((el) => io.observe(el))
}

/* ── Kínálat: a kiválasztott tétel képe a jobb oldalon ────────────────────── */
const items = $$('.item')
const frames = $$<HTMLImageElement>('#menuFrame img')
function selectItem(i: number): void {
  items.forEach((it, k) => it.classList.toggle('is-on', k === i))
  frames.forEach((f, k) => f.classList.toggle('is-on', k === i))
}
items.forEach((it, i) => {
  it.tabIndex = 0
  it.addEventListener('mouseenter', () => { if (finePointer) selectItem(i) })
  it.addEventListener('focus', () => selectItem(i))
  it.addEventListener('click', () => selectItem(i))
})

/* ── Galéria: képnézegető (előre/hátra, billentyűzet, húzás) ──────────────── */
const dlg = $<HTMLDialogElement>('#lb')
const lbImg = $<HTMLImageElement>('#lbImg')
const lbCap = $('#lbCap')
const thumbs = $$<HTMLButtonElement>('.g__b')
let cur = 0
let opener: HTMLElement | null = null

function show(i: number): void {
  if (!lbImg || !lbCap) return
  cur = (i + thumbs.length) % thumbs.length
  const t = thumbs[cur]
  lbImg.src = t.dataset.full ?? ''
  const alt = t.querySelector('img')?.alt ?? ''
  lbImg.alt = alt
  lbCap.textContent = alt ? `${alt} · ${cur + 1}/${thumbs.length}` : `${cur + 1} / ${thumbs.length}`
}
type VTDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }
function openLb(i: number, from: HTMLElement): void {
  if (!dlg) return
  opener = from
  const doc = document as VTDoc
  const thumbImg = from.querySelector('img')
  const doOpen = (): void => { show(i); dlg.showModal(); lenis?.stop() }
  if (doc.startViewTransition && !reduce && thumbImg) {
    thumbImg.style.viewTransitionName = 'lbimg'
    const vt = doc.startViewTransition(() => {
      thumbImg.style.viewTransitionName = ''
      doOpen()
      if (lbImg) lbImg.style.viewTransitionName = 'lbimg'
    })
    vt.finished.finally(() => { if (lbImg) lbImg.style.viewTransitionName = '' })
  } else doOpen()
}
function closeLb(): void {
  if (!dlg?.open) return
  const doc = document as VTDoc
  const back = opener?.querySelector('img')
  if (doc.startViewTransition && !reduce && back && lbImg) {
    lbImg.style.viewTransitionName = 'lbimg'
    const vt = doc.startViewTransition(() => {
      lbImg.style.viewTransitionName = ''
      back.style.viewTransitionName = 'lbimg'
      dlg.close()
    })
    vt.finished.finally(() => { back.style.viewTransitionName = '' })
  } else dlg.close()
}
thumbs.forEach((b, i) => b.addEventListener('click', () => openLb(i, b)))
$('#lbClose')?.addEventListener('click', closeLb)
$('#lbPrev')?.addEventListener('click', () => show(cur - 1))
$('#lbNext')?.addEventListener('click', () => show(cur + 1))
dlg?.addEventListener('click', (e) => { if (e.target === dlg) closeLb() })
dlg?.addEventListener('cancel', (e) => { e.preventDefault(); closeLb() })
dlg?.addEventListener('close', () => { lenis?.start(); opener?.focus({ preventScroll: true }) })
dlg?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(cur - 1)
  else if (e.key === 'ArrowRight') show(cur + 1)
})
let sx = 0
dlg?.addEventListener('pointerdown', (e) => { sx = e.clientX })
dlg?.addEventListener('pointerup', (e) => {
  const dx = e.clientX - sx
  if (Math.abs(dx) > 60 && e.pointerType !== 'mouse') show(cur + (dx < 0 ? 1 : -1))
})

/* ── Térkép: csak kattintásra tölt be (nem kerül a látogató IP-je a Google-höz előbb) ── */
$('#mapBtn')?.addEventListener('click', () => {
  const map = $('#map')
  if (!map) return
  const f = document.createElement('iframe')
  f.src = 'https://www.google.com/maps?q=Pozsonyi+%C3%BAt+22,+1137+Budapest&hl=' + currentLang() + '&z=16&output=embed'
  f.title = currentLang() === 'en' ? 'Map: Zsebi, Pozsonyi út 22' : 'Térkép: Zsebi, Pozsonyi út 22.'
  f.loading = 'lazy'
  f.referrerPolicy = 'no-referrer-when-downgrade'
  $('.map__veil', map)?.remove()
  map.appendChild(f)
})
