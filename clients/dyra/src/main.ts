// DYRA – interactions de la page : défilement doux, menu, carrousel, cartes, recommandations,
// moodboard, hélice de collagène, horaires « ouvert maintenant », carte Google au clic, FAQ.
// La scène 3D de l'accueil est chargée à part (import dynamique) pour ne rien bloquer.
import './styles.css'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
if (import.meta.env.DEV) Object.assign(window, { __st: ScrollTrigger, __gsap: gsap })
const root = document.documentElement
root.classList.add('js')

const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s)
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
const mobile = () => innerWidth <= 760

// ── Défilement doux (Lenis) relié à GSAP ───────────────────────────────────────────────
let lenis: Lenis | null = null
if (!reduced) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis!.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
function scrollToTarget(target: string | HTMLElement) {
  const el = typeof target === 'string' ? $(target) : target
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -8 })
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
  if (!a) return
  const id = a.getAttribute('href')!
  if (id.length < 2) return
  const el = $(id)
  if (!el) return
  e.preventDefault()
  closeMobileMenu()
  if (id === '#top') { lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }) }
  else scrollToTarget(el)
  history.replaceState(null, '', id)
})

// ── Menu mobile ────────────────────────────────────────────────────────────────────────
const burger = $<HTMLButtonElement>('.burger')!
const mmenu = $('#mobileMenu')!
function openMobileMenu() {
  mmenu.hidden = false
  requestAnimationFrame(() => mmenu.classList.add('open'))
  burger.setAttribute('aria-expanded', 'true')
  burger.setAttribute('aria-label', 'Menü bezárása')
  document.body.classList.add('menu-open')
  lenis?.stop()
}
function closeMobileMenu() {
  if (mmenu.hidden) return
  mmenu.classList.remove('open')
  burger.setAttribute('aria-expanded', 'false')
  burger.setAttribute('aria-label', 'Menü megnyitása')
  document.body.classList.remove('menu-open')
  lenis?.start()
  setTimeout(() => { if (!mmenu.classList.contains('open')) mmenu.hidden = true }, 450)
}
burger.addEventListener('click', () => (mmenu.hidden ? openMobileMenu() : closeMobileMenu()))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMobileMenu() })

// ── Menü : onglets, carrousel, cartes ──────────────────────────────────────────────────
const rail = $('#menuRail')!
const tabs = $$<HTMLButtonElement>('.tabs [role=tab]')
tabs.forEach((t) =>
  t.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t)))
    const f = t.dataset.filter
    const cards = $$('.card', rail)
    cards.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f))
    rail.scrollTo({ left: 0, behavior: 'smooth' })
    if (!reduced) gsap.fromTo(cards.filter((c) => !c.classList.contains('is-hidden')), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' })
  }),
)
$$<HTMLButtonElement>('[data-rail]').forEach((b) =>
  b.addEventListener('click', () => {
    const card = $('.card:not(.is-hidden)', rail)
    const step = card ? card.offsetWidth + 14 : 260
    rail.scrollBy({ left: Number(b.dataset.rail) * step * (mobile() ? 1 : 2), behavior: 'smooth' })
  }),
)
// Molette verticale sur le carrousel : laisser défiler la page (pas de capture).
$$<HTMLButtonElement>('.card-more').forEach((b) =>
  b.addEventListener('click', () => {
    const back = b.nextElementSibling as HTMLElement
    const open = b.getAttribute('aria-expanded') !== 'true'
    b.setAttribute('aria-expanded', String(open))
    back.hidden = !open
  }),
)
function focusCard(id: string) {
  const card = $('#' + id)
  if (!card) return
  tabs[0].click()
  scrollToTarget('#menu')
  setTimeout(() => {
    rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft - 20, behavior: 'smooth' })
    if (!reduced) gsap.fromTo(card, { scale: 0.96 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)' })
  }, 700)
}
$$<HTMLAnchorElement>('[data-jump]').forEach((a) =>
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); focusCard(a.dataset.jump!) }),
)

// ── Étlap (dialog) ─────────────────────────────────────────────────────────────────────
$$<HTMLButtonElement>('[data-open]').forEach((b) =>
  b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.open!) as HTMLDialogElement
    d.showModal()
    lenis?.stop()
  }),
)
$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('close', () => lenis?.start())
  d.addEventListener('click', (e) => { if (e.target === d) d.close() })
})

// ── Ajánlatunk (recommandations) ───────────────────────────────────────────────────────
const RECO = [
  { img: '/renders/rose-elixir.webp', alt: 'Rose Elixir smoothie', word: 'Smoothie', name: 'Rose Elixir', desc: 'málna, eper és mangó, rózsabimbóval.', price: '2 390 Ft' },
  { img: '/renders/timeless-beauty.webp', alt: 'Timeless Beauty shot', word: 'Shot', name: 'Timeless Beauty', desc: 'cékla, alma és lime, egyetlen kortyban.', price: '1 490 Ft' },
  { img: '/renders/strawberry-matcha.webp', alt: 'Strawberry Matcha', word: 'Matcha', name: 'Strawberry Matcha', desc: 'eper és kollagénnel dúsított matcha, rétegesen.', price: '1 990 Ft' },
]
let recoIdx = 0
const recoImg = $<HTMLImageElement>('.reco-img')!
const recoWord = $('.reco-word')!
const recoDesc = $('.reco-desc')!
const recoDots = $$<HTMLButtonElement>('[data-reco]')
RECO.forEach((r) => { const i = new Image(); i.src = r.img }) // préchargement
function showReco(i: number) {
  recoIdx = (i + RECO.length) % RECO.length
  const r = RECO[recoIdx]
  recoDots.forEach((d, k) => d.setAttribute('aria-selected', String(k === recoIdx)))
  const swap = () => {
    recoImg.src = r.img
    recoImg.alt = r.alt
    recoWord.textContent = r.word
    recoDesc.innerHTML = `<strong>${r.name}</strong> – ${r.desc} <span>${r.price}</span>`
  }
  if (reduced) return swap()
  gsap.timeline()
    .to([recoImg, recoWord], { opacity: 0, y: -16, duration: 0.3, ease: 'power2.in' })
    .add(swap)
    .fromTo(recoImg, { opacity: 0, y: 30, rotate: -6 }, { opacity: 1, y: 0, rotate: 0, duration: 0.8, ease: 'power3.out' })
    .fromTo(recoWord, { opacity: 0, y: 30, letterSpacing: '0.02em' }, { opacity: 1, y: 0, letterSpacing: '-0.05em', duration: 0.9, ease: 'power3.out' }, '<0.05')
}
recoDots.forEach((d) => d.addEventListener('click', () => showReco(Number(d.dataset.reco))))
$$<HTMLButtonElement>('[data-reco-step]').forEach((b) => b.addEventListener('click', () => showReco(recoIdx + Number(b.dataset.recoStep))))

// ── Philosophie : mots qui s'allument au scroll ────────────────────────────────────────
const lead = $('.reveal-words')
if (lead && !reduced) {
  const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  texts.forEach((t) => {
    const frag = document.createDocumentFragment()
    t.textContent!.split(/(\s+)/).forEach((part) => {
      if (!part) return
      if (/^\s+$/.test(part)) frag.append(part)
      else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s) }
    })
    t.replaceWith(frag)
  })
  gsap.to($$('.w', lead), {
    opacity: 1, stagger: 0.04, ease: 'none',
    scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 45%', scrub: true },
  })
}

// ── Apparitions, parallaxe ─────────────────────────────────────────────────────────────
if (!reduced) {
  $$('.page > .panel:not(.hero), .quad > *, .reco > *, .ritual > *').forEach((el) => el.classList.add('reveal'))
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: 'power3.out', overwrite: true }),
  })
  $$('.parallax-img img, .banner-img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } })
  })
  // Cartes du menu : entrée en cascade.
  gsap.fromTo($$('.card', rail).slice(0, 6), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: rail, start: 'top 85%' } })
  // Grands titres : légère montée.
  $$('.banner h2, .foot-word').forEach((el) =>
    gsap.fromTo(el, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }),
  )
  gsap.fromTo('.foot-glass', { x: 0, xPercent: -50, y: 80, rotate: 6, opacity: 0 }, { x: 0, xPercent: -50, y: 0, rotate: -8, opacity: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.foot-mark', start: 'top 85%' } })
  // Moodboard : profondeur au scroll (ordinateur), entrée « posée sur la table ».
  // fromTo partout (valeurs d'arrivée explicites) : un from() relié au scroll peut garder
  // l'état de départ comme état final après un ScrollTrigger.refresh().
  const board = $('.board')!
  const pieces = $$('[data-depth]', board)
  // GSAP prend la main sur `transform` : on lui donne l'inclinaison de chaque pièce (--r).
  const tilt = (p: HTMLElement) => parseFloat(getComputedStyle(p).getPropertyValue('--r')) || 0
  pieces.forEach((p) => gsap.set(p, { rotation: tilt(p) }))
  if (finePointer && !mobile()) {
    $$('.polaroid', board).forEach((p) => {
      p.addEventListener('pointerenter', () => gsap.to(p, { rotation: 0, scale: 1.05, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }))
      p.addEventListener('pointerleave', () => gsap.to(p, { rotation: tilt(p), scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }))
    })
  }
  if (!mobile()) {
    gsap.fromTo(pieces, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 1.2, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: board, start: 'top 80%' } })
    pieces.forEach((p) => {
      const d = Number(p.dataset.depth)
      gsap.fromTo(p, { y: 50 * d }, { y: -50 * d, ease: 'none', scrollTrigger: { trigger: board, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  } else {
    gsap.fromTo(pieces, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: board, start: 'top 85%' } })
  }
}

// ── Hélice de collagène (SVG) ──────────────────────────────────────────────────────────
const strands = $$<SVGPathElement>('.strand')
function helixPath(phase: number, offset: number) {
  let d = ''
  for (let y = 10; y <= 510; y += 6) {
    const x = 110 + Math.sin(y / 46 + phase + offset) * 70
    d += (y === 10 ? 'M' : 'L') + x.toFixed(1) + ' ' + y
  }
  return d
}
let helixPhase = 0
let helixOn = false
function drawHelix() {
  strands.forEach((s, i) => s.setAttribute('d', helixPath(helixPhase, (i * Math.PI * 2) / 3)))
}
drawHelix()
if (!reduced && strands.length) {
  new IntersectionObserver(([e]) => { helixOn = e.isIntersecting }).observe($('.helix')!)
  gsap.ticker.add((_, dt) => { if (helixOn) { helixPhase += dt * 0.0009; drawHelix() } })
}

// ── Horaires : jour courant + « ouvert maintenant » (heure de Budapest) ────────────────
const HOURS: Record<number, [number, number] | null> = { 0: null, 1: null, 2: [600, 1080], 3: [600, 1080], 4: [600, 1080], 5: [600, 1020], 6: [600, 900] }
const DAY_HU = ['vasárnap', 'hétfőn', 'kedden', 'szerdán', 'csütörtökön', 'pénteken', 'szombaton']
function budapestNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)!.value
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, min: Number(get('hour')) * 60 + Number(get('minute')) }
}
const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
function updateOpen() {
  const { day, min } = budapestNow()
  $$('.hours tr').forEach((tr) => tr.classList.toggle('today', Number(tr.dataset.day) === day))
  const el = $('[data-open-status]')
  if (!el) return
  const h = HOURS[day]
  if (h && min >= h[0] && min < h[1]) {
    el.textContent = `Most nyitva · ${fmt(h[1])}-ig`
    el.classList.add('is-open')
    return
  }
  el.classList.remove('is-open')
  for (let k = 0; k < 8; k++) {
    const d = (day + k) % 7
    const hh = HOURS[d]
    if (!hh) continue
    if (k === 0 && min >= hh[0]) continue
    el.textContent = k === 0 ? `Most zárva · ma ${fmt(hh[0])}-kor nyitunk` : k === 1 ? `Most zárva · holnap ${fmt(hh[0])}-kor nyitunk` : `Most zárva · ${DAY_HU[d]} ${fmt(hh[0])}-kor nyitunk`
    return
  }
}
updateOpen()
setInterval(updateOpen, 60_000)

// ── Carte Google : chargée seulement au clic (aucun cookie tiers avant) ────────────────
$('[data-load-map]')?.addEventListener('click', () => {
  const box = $('[data-map]')!
  const f = document.createElement('iframe')
  f.title = 'DYRA – Kollagén Bár a térképen'
  f.loading = 'lazy'
  f.referrerPolicy = 'no-referrer-when-downgrade'
  f.src = 'https://www.google.com/maps?q=DYRA+Kollag%C3%A9n+B%C3%A1r,+Klapka+utca+7,+1134+Budapest&z=16&output=embed'
  box.replaceChildren(f)
})

// ── FAQ : ouverture animée (hauteur) ───────────────────────────────────────────────────
$$<HTMLDetailsElement>('.qa').forEach((d) => {
  const summary = $('summary', d)!
  const body = $('.qa-body', d)!
  summary.addEventListener('click', (e) => {
    if (reduced) return
    e.preventDefault()
    if (d.open) {
      gsap.to(body, { height: 0, duration: 0.45, ease: 'power3.inOut', onComplete: () => { d.open = false; body.style.height = '' } })
    } else {
      $$<HTMLDetailsElement>('.qa[open]').forEach((o) => { if (o !== d) ($('summary', o) as HTMLElement).click() })
      d.open = true
      gsap.fromTo(body, { height: 0 }, { height: body.scrollHeight, duration: 0.55, ease: 'power3.out', onComplete: () => { body.style.height = '' } })
    }
  })
})

// ── Accueil 3D ─────────────────────────────────────────────────────────────────────────
const hero = $('.hero')!
const canvas = $<HTMLCanvasElement>('.hero-canvas')!
function webglOk() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    if (!gl) return false
    const dbg = gl.getExtension('WEBGL_debug_renderer_info')
    const r = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|basic render/i.test(r) || new URLSearchParams(location.search).has('gl')
  } catch { return false }
}
const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
// ── Écran de chargement ────────────────────────────────────────────────────────────────
// Logo DYRA + barre fine qui avance avec les vraies étapes (polices, image d'accueil, 3D),
// minimum 1,8 s pour laisser le logo se dessiner, maximum 6 s. Puis le rideau se lève et
// l'accueil joue son entrée (textes, 3D).
const loader = $('#loader')
let markLoaded!: () => void
const loaded = new Promise<void>((r) => (markLoaded = r))
const steps: Promise<unknown>[] = []
const bar = loader ? $('.ld-bar i', loader) : null
let done = 0
// La barre avance au rythme du temps (≈ 1,7 s) sans jamais dépasser ce qui est vraiment chargé.
let barRaf = 0
const progress = () => {
  if (!bar || barRaf) return
  const t0 = performance.now()
  const step = () => {
    const real = done / Math.max(1, steps.length)
    const shown = Math.min(real, (performance.now() - t0) / 1700)
    bar.style.setProperty('--p', shown.toFixed(4))
    barRaf = shown < 1 && loader?.isConnected ? requestAnimationFrame(step) : 0
  }
  barRaf = requestAnimationFrame(step)
}
const track = (p: Promise<unknown>) => { steps.push(p.catch(() => {}).then(() => { done++ })) }
if (!loader || !bar || root.classList.contains('is-loaded')) {
  loader?.remove()
  root.classList.add('is-loaded')
  markLoaded()
} else {
  lenis?.stop()
  // Le logo attend sa police (sinon il changerait de forme en pleine animation), 1 s au plus.
  const font = Promise.race([document.fonts?.load('600 1em "Cormorant Garamond Variable"') ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1000))])
  font.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { loader.classList.add('ld-go'); progress() })))
  track(font)
  track(document.fonts?.ready ?? Promise.resolve())
  const heroImg = $<HTMLImageElement>('.hero-fallback img')
  if (heroImg) track(heroImg.decode())
  const t0 = performance.now()
  const finish = () => {
    if (root.classList.contains('is-loaded')) return
    cancelAnimationFrame(barRaf)
    bar.style.setProperty('--p', '1')
    setTimeout(() => {
      loader.classList.add('ld-out')
      root.classList.add('is-loaded')
      lenis?.start()
      markLoaded()
      setTimeout(() => loader.remove(), 1700)
    }, 380)
  }
  // Les étapes peuvent s'ajouter (la 3D) jusqu'au prochain tour : on attend puis on compte.
  setTimeout(() => {
    const all = (): Promise<unknown> => { const n = steps.length; return Promise.all(steps).then(() => (steps.length > n ? all() : undefined)) }
    all().then(() => setTimeout(finish, Math.max(0, 1800 - (performance.now() - t0))))
  }, 0)
  setTimeout(finish, 6000)
}

if (!reduced && !saveData && webglOk()) {
  let firstFrame!: () => void
  if (!root.classList.contains('is-loaded')) {
    // La première image 3D compte dans le chargement (2,5 s au plus : sinon l'image de repli suffit).
    const shown = new Promise<void>((r) => (firstFrame = r))
    track(Promise.race([shown, new Promise((r) => setTimeout(r, 2500))]))
  }
  import('./three/hero')
    .then(({ initHero }) => initHero(canvas, hero, { finePointer, start: loaded, onFirstFrame: () => firstFrame?.() }))
    .catch((e) => { console.warn('3D indisponible', e); firstFrame?.() })
}

// Entrée de l'accueil (textes).
if (!reduced) {
  loaded.then(() => gsap.from('.nav > *', { y: -20, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.35 }))
  // L'entrée de la pastille et des textes est en CSS (animation `rise`) : un from() GSAP sur
  // les mêmes éléments que le fondu au scroll se figeait sur son état de départ.
  // Au scroll, les éléments de l'accueil s'effacent doucement (valeurs de départ explicites).
  gsap.fromTo('.hero-chip, .hero-copy, .scroll-cue', { opacity: 1, y: 0 }, { opacity: 0, y: -30, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: '45% top', scrub: true } })
}
addEventListener('load', () => ScrollTrigger.refresh())
document.fonts?.ready.then(() => ScrollTrigger.refresh())
