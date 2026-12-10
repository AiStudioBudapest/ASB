import './styles.css'
import Lenis from 'lenis'
import { initLang } from './i18n'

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
  // A Lenis a cél scroll-margin-top értékét (section[id] a CSS-ben) magától levonja, ezért nincs külön offset.
  if (lenis && !instant) lenis.scrollTo(target as HTMLElement, { duration: 1.5 })
  else target.scrollIntoView({ behavior: reduce || instant ? 'auto' : 'smooth', block: 'start' })
}

function lockScroll(lock: boolean): void {
  if (lock) lenis?.stop()
  else lenis?.start()
}

/* ── Betöltő → a hero belépő animációja; a videó csak ekkor indul (az elejétől) ─────────────── */
const video = $<HTMLVideoElement>('#heroVideo')
let ready = false
let videoReady = false
const t0 = performance.now()
let fontsReady = false

function playVideo(): void {
  if (!video || reduce) return
  const p = video.play()
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      // Az automatikus lejátszást a böngésző (pl. iOS energiatakarékos mód) megtilthatja: az első érintésre újrapróbáljuk.
      const retry = (): void => {
        video.play().catch(() => undefined)
        for (const ev of ['pointerdown', 'touchstart', 'keydown']) window.removeEventListener(ev, retry)
      }
      for (const ev of ['pointerdown', 'touchstart', 'keydown']) window.addEventListener(ev, retry, { once: true, passive: true })
    })
  }
}

function reveal(): void {
  if (ready) return
  ready = true
  root.classList.add('is-ready')
  playVideo()
}

function tryReveal(): void {
  if (ready || !fontsReady) return
  const elapsed = performance.now() - t0
  if (!videoReady && elapsed < 4200) return
  const wait = Math.max(0, 1100 - elapsed)
  window.setTimeout(reveal, wait)
}

if (video) {
  const mark = (): void => {
    videoReady = true
    tryReveal()
  }
  if (reduce || !video.getAttribute('src') || video.readyState >= 3) mark()
  else video.addEventListener('canplay', mark, { once: true })
  // Ha a videó nem tölt be időben, a poszter marad, az oldal így is megjelenik.
  window.setTimeout(tryReveal, 4300)
}
const fontsDone = (): void => {
  fontsReady = true
  tryReveal()
}
if (document.fonts && document.fonts.ready) {
  void document.fonts.ready.then(fontsDone)
  window.setTimeout(fontsDone, 2500)
} else fontsDone()

/* ── A videó szünetel, ha nincs a képernyőn (akkumulátor), és ha az oldal háttérbe kerül ──────── */
if (video) {
  const frame = $('.hero__frame')
  let visible = true
  const sync = (): void => {
    if (!ready || reduce) return
    if (visible && !document.hidden) video.play().catch(() => undefined)
    else video.pause()
  }
  if (frame && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      sync()
    }, { threshold: 0.05 }).observe(frame)
  }
  document.addEventListener('visibilitychange', sync)
}

/* ── Fejléc: görgetésre árnyék, aktív pont, mobil menü ───────────────────────────────────── */
const nav = $('#nav')
const burger = $<HTMLButtonElement>('#burger')
const mnav = $('#mnav')
let menuOpen = false

function setMenu(open: boolean): void {
  if (!burger || !mnav || open === menuOpen) return
  menuOpen = open
  root.classList.toggle('menu-open', open)
  burger.setAttribute('aria-expanded', String(open))
  mnav.setAttribute('aria-hidden', String(!open))
  mnav.toggleAttribute('inert', !open)
  lockScroll(open)
}
mnav?.toggleAttribute('inert', true)
burger?.addEventListener('click', () => setMenu(!menuOpen))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) {
    setMenu(false)
    burger?.focus()
  }
})
matchMedia('(min-width: 1280px)').addEventListener('change', (e) => { if (e.matches) setMenu(false) })

const onScroll = (): void => {
  nav?.classList.toggle('is-stuck', window.scrollY > 8)
}
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// Horgonylinkek: sima ugrás (Lenis), a mobil menü bezárul
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
  const id = a.getAttribute('href') ?? ''
  if (id === '#' || id.length < 2) return
  const target = id === '#top' ? document.body : $(id)
  if (!target) return
  e.preventDefault()
  const wasOpen = menuOpen
  if (wasOpen) setMenu(false)
  window.setTimeout(() => {
    if (id === '#top') {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 })
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    } else scrollToEl(target)
    history.replaceState(null, '', id)
  }, wasOpen ? 380 : 0)
})

// Aktív menüpont
const links = $$<HTMLAnchorElement>('.nav__links a[data-nav]')
const secs = links.map((l) => $(`#${l.dataset.nav}`)).filter((s): s is HTMLElement => !!s)
if ('IntersectionObserver' in window && secs.length) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue
      links.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === en.target.id))
    }
  }, { rootMargin: '-42% 0px -52% 0px' })
  secs.forEach((s) => io.observe(s))
  const hero = $('#top')
  if (hero) new IntersectionObserver(([en]) => { if (en.isIntersecting) links.forEach((l) => l.classList.remove('is-active')) }, { rootMargin: '-42% 0px -52% 0px' }).observe(hero)
}

/* ── Megjelenés görgetésre ───────────────────────────────────────────────────────────────── */
const rvEls = $$('.rv')
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue
      en.target.classList.add('in')
      io.unobserve(en.target)
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  // kis késleltetés a szomszédos elemek között (kollekciók, galéria, pontok)
  const groups = ['.coll__grid', '.gal__cols', '.points', '.reviews__grid', '.copper__art']
  rvEls.forEach((el) => {
    for (const g of groups) {
      const parent = el.closest(g)
      if (parent) {
        const idx = Array.from(parent.querySelectorAll('.rv')).indexOf(el)
        el.style.setProperty('--d', `${Math.min(idx % 4, 3) * 0.09}s`)
        break
      }
    }
    io.observe(el)
  })
} else {
  root.classList.add('no-io')
}

/* ── Enyhe párhuzam (csak egérrel és nagyobb kijelzőn) ───────────────────────────────────── */
const para = $$<HTMLElement>('[data-parallax]')
if (para.length && finePointer && !reduce) {
  let queued = false
  const update = (): void => {
    queued = false
    if (innerWidth < 900) return
    const vh = innerHeight
    const rects = para.map((el) => el.getBoundingClientRect())
    para.forEach((el, i) => {
      const r = rects[i]
      if (r.bottom < -200 || r.top > vh + 200) return
      const k = parseFloat(el.dataset.parallax ?? '0')
      const py = (r.top + r.height / 2 - vh / 2) * k
      el.style.setProperty('--py', `${py.toFixed(1)}px`)
    })
  }
  const queue = (): void => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', queue)
  queue()
}

/* ── Kiemelt darabok: lapozó gombok ──────────────────────────────────────────────────────── */
const track = $<HTMLElement>('#sigTrack')
const prev = $<HTMLButtonElement>('#sigPrev')
const next = $<HTMLButtonElement>('#sigNext')
if (track && prev && next) {
  const step = (dir: number): void => {
    const item = track.querySelector<HTMLElement>('.sig__item')
    const w = (item?.offsetWidth ?? 340) + 24
    track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' })
  }
  const state = (): void => {
    prev.disabled = track.scrollLeft < 8
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8
  }
  prev.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  track.addEventListener('scroll', state, { passive: true })
  window.addEventListener('resize', state)
  state()
}

/* ── Galéria: kiegyensúlyozott elrendezés ────────────────────────────────────────────────── */
// A képek mérete (width/height attribútum) ismert, ezért nem kell megvárni a betöltésüket:
// mindig a legrövidebb oszlopba kerül a következő kép, így nem marad lyuk az aljánál.
// JS nélkül a CSS-oszlopok (.gal__cols) maradnak.
const gal = $<HTMLElement>('#gal')
if (gal) {
  const items = Array.from(gal.querySelectorAll<HTMLElement>(':scope > .g'))
  const ratios = items.map((li) => {
    const im = li.querySelector('img')
    const w = Number(im?.getAttribute('width'))
    const h = Number(im?.getAttribute('height'))
    return w > 0 && h > 0 ? h / w : 1.25
  })
  let lastKey = ''
  const layout = (): void => {
    const cs = getComputedStyle(gal)
    const n = Math.max(1, parseInt(cs.getPropertyValue('--n'), 10) || 2)
    const gap = parseFloat(cs.columnGap) || 12
    const width = gal.clientWidth
    const key = `${n}|${width}|${gap}`
    if (!width || key === lastKey) return
    lastKey = key
    gal.classList.add('is-m')
    const cw = (width - gap * (n - 1)) / n
    const heights: number[] = Array.from({ length: n }, () => 0)
    items.forEach((li, i) => {
      let c = 0
      for (let k = 1; k < n; k++) if (heights[k] < heights[c] - 0.5) c = k
      li.style.width = `${cw.toFixed(2)}px`
      li.style.left = `${(c * (cw + gap)).toFixed(2)}px`
      li.style.top = `${heights[c].toFixed(2)}px`
      heights[c] += cw * ratios[i] + gap
    })
    gal.style.height = `${(Math.max(...heights) - gap).toFixed(2)}px`
  }
  layout()
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(gal)
  else window.addEventListener('resize', layout)
}

/* ── Galéria + fényképnéző ───────────────────────────────────────────────────────────────── */
const lb = $('#lb')
const lbImg = $<HTMLImageElement>('#lbImg')
const lbCap = $('#lbCap')
const lbClose = $<HTMLButtonElement>('#lbClose')
const lbPrev = $<HTMLButtonElement>('#lbPrev')
const lbNext = $<HTMLButtonElement>('#lbNext')
const thumbs = $$<HTMLButtonElement>('#gal .g button')
let lbIndex = 0
let lastFocus: HTMLElement | null = null

function largest(img: HTMLImageElement): string {
  const parts = (img.getAttribute('srcset') ?? '').split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)
  return parts.length ? parts[parts.length - 1] : img.currentSrc || img.src
}

function showPhoto(i: number): void {
  if (!lbImg || !lbCap || !thumbs.length) return
  lbIndex = (i + thumbs.length) % thumbs.length
  const src = thumbs[lbIndex].querySelector<HTMLImageElement>('img')
  if (!src) return
  lbImg.src = largest(src)
  lbImg.alt = src.alt
  lbCap.textContent = src.alt
}

function openLb(i: number, from: HTMLElement | null): void {
  if (!lb) return
  lastFocus = from
  showPhoto(i)
  lb.hidden = false
  lockScroll(true)
  root.style.overflow = 'hidden'
  lbClose?.focus()
}

function closeLb(): void {
  if (!lb || lb.hidden) return
  lb.hidden = true
  root.style.overflow = ''
  lockScroll(false)
  lastFocus?.focus()
}

thumbs.forEach((b, i) => b.addEventListener('click', () => openLb(i, b)))
lbClose?.addEventListener('click', closeLb)
lbPrev?.addEventListener('click', () => showPhoto(lbIndex - 1))
lbNext?.addEventListener('click', () => showPhoto(lbIndex + 1))
lb?.addEventListener('click', (e) => {
  if (e.target === lb) closeLb()
})
document.addEventListener('keydown', (e) => {
  if (!lb || lb.hidden) return
  if (e.key === 'Escape') closeLb()
  else if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1)
  else if (e.key === 'ArrowRight') showPhoto(lbIndex + 1)
  else if (e.key === 'Tab') {
    const f = [lbClose, lbPrev, lbNext].filter((x): x is HTMLButtonElement => !!x)
    const i = f.indexOf(document.activeElement as HTMLButtonElement)
    e.preventDefault()
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus()
  }
})
// húzás ujjal (balra / jobbra)
let sx = 0
lb?.addEventListener('pointerdown', (e) => { sx = e.clientX })
lb?.addEventListener('pointerup', (e) => {
  const dx = e.clientX - sx
  if (Math.abs(dx) > 60) showPhoto(lbIndex + (dx < 0 ? 1 : -1))
})
