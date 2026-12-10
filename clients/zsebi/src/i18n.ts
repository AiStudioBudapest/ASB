// Kétnyelvű felület: a magyar szöveg a HTML-ben van (ez az alapértelmezett, ezt látja a keresőrobot és
// a JS nélküli olvasó is) – induláskor eltesszük, az angolt innen a szótárból tesszük a helyére.
export type Lang = 'hu' | 'en'

const EN: Record<string, string> = {
  skip: 'Skip to content',
  'brand.tag': 'Artisan bakery',
  'nav.home': 'Home',
  'nav.story': 'Our story',
  'nav.menu': 'Selection',
  'nav.craft': 'The art of baking',
  'nav.gallery': 'Gallery',
  'nav.visit': 'Visit us',
  'aria.insta': 'Instagram: @zsebibudapest',
  'aria.map': 'Directions on Google Maps',
  'aria.menu': 'Menu',
  'aria.close': 'Close',
  'aria.prev': 'Previous photo',
  'aria.next': 'Next photo',
  'aria.rating': 'Google rating: 4.7 out of 5, based on 259 reviews',

  'hero.label': 'Artisan<br />croissants',
  'hero.t1': 'freshly',
  'hero.t2': 'baked',
  'hero.badge': 'Újlipótváros<br />Budapest',
  'hero.lead': 'Golden, flaky croissants and artisan pastries on Pozsonyi út, in the heart of Újlipótváros.',
  'hero.cta': 'Discover our selection',
  'hero.stat1': 'Google<br />rating',
  'hero.stat2': 'Pozsonyi út<br />District XIII',
  'hero.alt': 'Two golden, flaky croissants',

  'alt.story1': 'Inside Zsebi: croissants and pastries on the counter',
  'alt.story2': 'Chalkboard on the pavement: “Hello Zsebi!” – bejgli, babka',
  'alt.g1': 'A ZSEBI paper bag, a coffee and a brownie on a marble table',
  'alt.g2': 'Croissants with dark tips in a basket',
  'alt.g3': 'A pistachio-topped pastry spiral on a white plate',
  'alt.g4': 'Croissants and pastries on the round display table',
  'alt.g5': 'The bakery interior with a sunlit marble floor',
  'alt.g6': 'Herb-topped pastries in a wire basket',
  'alt.g7': 'A chocolate-tipped croissant next to a ZSEBI coffee cup',
  'alt.g8': 'A slice of Basque cheesecake in a kraft tray',

  'story.label': 'Our story',
  'story.title1': 'behind',
  'story.title2': 'the name',
  'story.p1': 'Zsebi is an artisan bakery and pastry shop in Budapest’s 13th district, at Pozsonyi út 22.',
  'story.p2': 'It began in Advent 2020 as a small pop-up shop and took its name from a rescued fox terrier.',
  'story.p3': 'Today we welcome you with croissants, brownies, Basque cheesecake and bread.',

  'menu.label': 'Our selection',
  'menu.title': 'what we bake',
  'p1.t': 'Croissant',
  'p1.d': 'Golden, crisp and layered – a guest favourite.',
  'p2.t': 'Pistachio roll',
  'p2.d': 'Layered dough coiled into a spiral and sprinkled with pistachio.',
  'p3.t': 'Basque cheesecake',
  'p3.d': 'Creamy inside, with a deeply caramelised top.',
  'p4.t': 'Cheesecake brownie',
  'p4.d': 'Chocolate brownie with creamy cheesecake.',
  'p5.t': 'Bread',
  'p5.d': 'Potato bread and other freshly baked loaves.',
  'menu.note': 'The selection may change from day to day – ask at the counter or on Instagram for what is available.',

  'craft.label': 'The art of baking',
  'craft.title1': 'layer',
  'craft.title2': 'by layer',
  'craft.lead': 'A good croissant is a matter of patience: the layers of laminated dough build up fold by fold.',
  'craft.s1t': 'Patience',
  'craft.s1d': 'Rest, fold, rest again: laminated dough will not be rushed.',
  'craft.s2t': 'Layers',
  'craft.s2d': 'Hair-thin, alternating layers of dough and fat give the croissant its characteristic structure.',
  'craft.s3t': 'Heat',
  'craft.s3d': 'In the oven the layers open up and the surface turns golden brown.',

  'gal.label': 'Gallery',
  'gal.title': 'moments',
  'gal.sub': 'Moments from Zsebi. Click a photo to enlarge it.',

  'visit.label': 'Visit us',
  'visit.title1': 'we are waiting',
  'visit.title2': 'on Pozsonyi út',
  'visit.addr': 'Address',
  'visit.phone': 'Phone',
  'visit.hours': 'Opening hours',
  'visit.hoursTxt': 'Every day, 8:00–17:00',
  'visit.route': 'Get directions',
  'visit.insta': 'Instagram',
  'visit.loadmap': 'Open the map',
  'visit.maphint': 'The map is a Google service and only loads when you click the button.',

  'foot.nav': 'Pages',
  'foot.visit': 'Contact',
  'foot.demo': 'Demo website – the text and the temporary photos (taken from Google Maps users’ contributions) await the client’s approval. The croissant photo on the home screen is an illustration (Pexels, free licence).',
  'foot.top': 'Back to top ↑',

  'meta.title': 'Zsebi – artisan bakery & pastry shop · Pozsonyi út 22, Budapest',
  'meta.desc': 'Zsebi – artisan bakery and pastry shop in Újlipótváros, Pozsonyi út 22: croissants, Basque cheesecake, brownies and bread, open every day 8 am–5 pm. Demo website.',
}

const STORE_KEY = 'zsebi_lang'
const originals = new Map<Element, { html: string; alt: string | null; aria: string | null }>()
let hu = { title: '', desc: '' }
let current: Lang = 'hu'

function meta(sel: string): HTMLMetaElement | null {
  return document.head.querySelector<HTMLMetaElement>(sel)
}

function apply(lang: Lang): void {
  current = lang
  document.documentElement.lang = lang
  document.documentElement.dataset.lang = lang
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as string
    const o = originals.get(el)
    el.innerHTML = lang === 'hu' || !EN[key] ? (o?.html ?? el.innerHTML) : EN[key]
  })
  document.querySelectorAll<HTMLElement>('[data-i18n-alt]').forEach((el) => {
    const key = el.dataset.i18nAlt as string
    const o = originals.get(el)
    el.setAttribute('alt', lang === 'hu' ? (o?.alt ?? '') : (EN[key] ?? o?.alt ?? ''))
  })
  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria as string
    const o = originals.get(el)
    el.setAttribute('aria-label', lang === 'hu' ? (o?.aria ?? '') : (EN[key] ?? o?.aria ?? ''))
  })
  document.title = lang === 'hu' ? hu.title : EN['meta.title']
  const desc = lang === 'hu' ? hu.desc : EN['meta.desc']
  meta('meta[name="description"]')?.setAttribute('content', desc)
  meta('meta[property="og:title"]')?.setAttribute('content', lang === 'hu' ? 'Zsebi – kézműves pékség és cukrászda' : 'Zsebi – artisan bakery & pastry shop')
  meta('meta[property="og:locale"]')?.setAttribute('content', lang === 'hu' ? 'hu_HU' : 'en_GB')
  document.querySelectorAll<HTMLButtonElement>('.lang__b').forEach((b) => {
    const on = b.dataset.lang === lang
    b.classList.toggle('is-on', on)
    b.setAttribute('aria-pressed', String(on))
  })
}

export function setLang(lang: Lang, animate = true): void {
  if (lang === current) return
  try { localStorage.setItem(STORE_KEY, lang) } catch { /* privát mód: nem baj */ }
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition
  if (animate && typeof vt === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) vt.call(document, () => apply(lang))
  else apply(lang)
}

export function initLang(): void {
  document.querySelectorAll<HTMLElement>('[data-i18n],[data-i18n-alt],[data-i18n-aria]').forEach((el) => {
    originals.set(el, { html: el.innerHTML, alt: el.getAttribute('alt'), aria: el.getAttribute('aria-label') })
  })
  hu = { title: document.title, desc: meta('meta[name="description"]')?.content ?? '' }
  document.querySelectorAll<HTMLButtonElement>('.lang__b').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang as Lang)))
  // Új látogató mindig magyarul indul; az ismétlődő látogató a korábbi választását kapja.
  let start: Lang = 'hu'
  const q = new URLSearchParams(location.search).get('lang')
  try { if (localStorage.getItem(STORE_KEY) === 'en') start = 'en' } catch { /* ignore */ }
  if (q === 'en' || q === 'hu') start = q
  if (start !== 'hu') apply(start)
}

export function currentLang(): Lang {
  return current
}
