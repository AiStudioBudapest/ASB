// Kétnyelvű felület: a magyar szöveg a HTML-ben van (ez az alapértelmezett, ezt látja a keresőrobot és
// a JS nélküli olvasó is) – induláskor eltesszük, az angolt innen a szótárból tesszük a helyére.
export type Lang = 'hu' | 'en'

const KEY = 'sharika_lang'

const EN: Record<string, string> = {
  'meta.title': 'SHARIKA Jewelry – handmade copper jewelry · Hegedűs Gyula u. 20/B, Budapest',
  'meta.desc': 'SHARIKA Jewelry: one-of-a-kind, handmade copper jewelry made from nature’s small treasures, in Sára Fairgrieve’s little shop in Budapest’s 13th district (Hegedűs Gyula utca 20/B). Open Monday to Thursday, 11 am – 4 pm. Demo website.',
  'meta.ogTitle': 'SHARIKA Jewelry – handmade copper jewelry',
  'meta.ogDesc': 'One-of-a-kind, handmade copper jewelry made from nature’s small treasures. Budapest 13th district, Hegedűs Gyula utca 20/B.',

  skip: 'Skip to content',
  'aria.home': 'SHARIKA Jewelry – home',
  'aria.nav': 'Main menu',
  'aria.foot': 'Footer menu',
  'aria.menu': 'Menu',
  'aria.prev': 'Previous',
  'aria.next': 'Next',
  'aria.sig': 'Signature pieces',
  'aria.open': 'View larger',
  'aria.close': 'Close',
  'aria.map': 'Open in Google Maps',
  'aria.ig': 'Instagram: @sharikajewelry',
  'aria.fb': 'Facebook: Sharika Jewelry',
  'aria.tt': 'TikTok: @thesharikalife',
  'aria.photos': 'Photos',

  'nav.about': 'About',
  'nav.collections': 'Collections',
  'nav.copper': 'The art of copper',
  'nav.signature': 'Signature pieces',
  'nav.gallery': 'Gallery',
  'nav.visit': 'Visit us',
  'nav.cta': 'Directions & opening hours',

  'hero.eyebrow': 'Handmade jewelry · Budapest',
  'hero.h1': 'Back to what <em>matters.</em>',
  'hero.lead': 'One-of-a-kind, handmade copper jewelry made from nature’s small treasures – in Sára Fairgrieve’s little shop in Budapest’s 13th district.',
  'hero.cta1': 'Discover the collection',
  'hero.cta2': 'Directions to the shop',
  'hero.videoLabel': 'Decorative animation: a ring taking shape from molten metal',
  'hero.f1': 'the SHARIKA story began in Abu Dhabi',
  'hero.f2t': 'By hand',
  'hero.f2': 'every piece is handmade, so each one is unique',
  'hero.f3': '13th district, Hegedűs Gyula utca 20/B',

  'about.eyebrow': 'About',
  'about.h2': 'More than <em>jewelry.</em>',
  'about.p1': 'SHARIKA was born in Abu Dhabi in 2022 and has now come to life again in Budapest, in a little shop of its own in the 13th district. Its founder, Sára Fairgrieve, spent years working abroad for luxury brands, surrounded by jewelry and beautiful things. After a while she realised she didn’t just want to sell them – she wanted to create them.',
  'about.p2': 'Today she makes one-of-a-kind jewelry from nature’s small treasures, with her own hands, in copper, with natural stones and pearls. She also preserves real leaves, flowers and other natural wonders set in copper.',
  'about.quote': '“For me, every piece of jewelry is a story. About the beauty of nature, about transience, about rebirth, and about how much beauty lies in imperfection.”',
  'about.quoteBy': 'Sára Fairgrieve, the dreamer behind SHARIKA',
  'about.cap': 'The shop sign on Hegedűs Gyula utca: “Back to what matters”.',

  'coll.eyebrow': 'Collections',
  'coll.h2': 'What you’ll find at <em>SHARIKA</em>',
  'coll.lede': 'Every piece is unique and handmade. She also shows her new pieces on Instagram.',
  'coll.c1': 'Rings',
  'coll.c1d': 'Stones set in copper, living textures.',
  'coll.c2': 'Necklaces',
  'coll.c2d': 'Pendants and chains, shaped one by one.',
  'coll.c3': 'Earrings',
  'coll.c3d': 'Pearls and copper, light as air.',
  'coll.c4': 'Bracelets',
  'coll.c4d': 'Braided copper with colourful stones.',
  'coll.c5': 'Linen & silk clothing',
  'coll.c5d': 'Natural fabrics alongside the jewelry.',
  'coll.c6': 'Copper objects',
  'coll.c6d': 'Pure copper, made to last.',

  'copper.eyebrow': 'The art of copper',
  'copper.h2': 'Copper <em>lives.</em>',
  'copper.lede': 'Many people think of copper as a plain, everyday metal. For Sára that is exactly what makes it special: copper lives, it changes, and every piece writes its own story.',
  'copper.p1t': 'A warm colour',
  'copper.p1': 'Its warm tone suits almost every skin tone and combines beautifully with gold and silver.',
  'copper.p2t': 'An ancient metal',
  'copper.p2': 'One of humanity’s oldest metals – we have been wearing it as jewelry for thousands of years.',
  'copper.p3t': 'It lives and changes',
  'copper.p3': 'Over time it develops a noble patina, so the piece grows old gracefully with its wearer. If you prefer a bright shine, a little polishing brings it back.',
  'copper.p4t': 'Shaped by hand',
  'copper.p4': 'She makes the settings by hand using electroforming – a single textured piece can take 3–4 days.',

  'sig.eyebrow': 'Signature pieces',
  'sig.h2': 'One of a kind, <em>one story.</em>',
  'sig.s1': 'Pendant & ring',
  'sig.s2': 'Pearl earrings',
  'sig.s3': 'Headpiece',
  'sig.s4': 'Pendant necklace',
  'sig.s5': 'Black stone pendant',
  'sig.tag': 'One of a kind',
  'sig.cta': 'New pieces on Instagram',

  'gal.eyebrow': 'Gallery',
  'gal.h2': 'Moments from the <em>shop</em>',
  'gal.lede': 'Old wood, dried flowers, plants and natural materials – the SHARIKA space.',

  'visit.eyebrow': 'Visit us',
  'visit.h2': 'We’d love to see you on <em>Hegedűs Gyula utca.</em>',
  'visit.city': '1136 Budapest · 13th district',
  'visit.d1': 'Monday – Thursday',
  'visit.d2': 'Friday – Sunday',
  'visit.closed': 'closed',
  'visit.dir': 'Directions on Google Maps',
  'visit.map': 'Open in Google Maps',
  'visit.pin': 'Hegedűs Gyula u. 20/B',

  'rev.eyebrow': 'In our guests’ words · Google reviews',
  'rev.q1': '“Such a lovely little shop with a warm and welcoming atmosphere!”',
  'rev.t1': '',
  'rev.q2': '“A touch of nature in the middle of the big city, with a wonderful owner.”',
  'rev.t2': 'Translated from the Hungarian original.',
  'rev.src': 'Google review',

  'foot.tag': 'Always more than just jewelry…',
  'foot.menu': 'Pages',
  'foot.coll': 'Collections',
  'foot.contact': 'Contact',
  'foot.rights': 'All rights reserved.',
  'foot.demo': 'Demo website. The photos come from SHARIKA Jewelry’s Google Maps profile (temporary use); the guest quotes are Google reviews.',

  'alt.sign-board': 'The sign at the SHARIKA entrance: “Back to what matters”, handmade jewelry, natural linen & silk clothing, pure copper objects',
  'alt.storefront': 'The SHARIKA Jewelry shop window on Hegedűs Gyula utca',
  'alt.bracelet': 'Braided copper bracelet with colourful stones against natural wood',
  'alt.pendant-driftwood': 'Copper pendant and a ring with a violet stone among natural wood',
  'alt.necklace-niche': 'Pendant necklace on a white bust inside a carved wooden niche',
  'alt.necklace-stand': 'Copper necklace and ring on a white stand on an old wooden table',
  'alt.linen-cabinet': 'White linen garments hanging in a wooden cabinet',
  'alt.ring-macro': 'Close-up of a ring with a large raw violet stone and textured copper, resting on driftwood',
  'alt.pearl-earrings': 'Copper earrings with baroque pearls in front of pampas grass',
  'alt.facade-sign': 'The SHARIKA Jewelry shop sign: “SHARIKA JEWELRY by Fairgrieve Sára”, 2022',
  'alt.headpiece': 'Headpiece with copper and stone details on a mannequin head',
  'alt.hand-rings': 'Rings worn on a hand among dried flowers',
  'alt.ring-pedestal': 'A ring on a wooden pedestal among plants',
  'alt.black-pendant': 'Black stone pendant in a copper setting against a white background',
  'alt.vase-driftwood': 'Ceramic vase with dried flowers and a piece of driftwood',
  'alt.driftwood-table': 'A driftwood root on an old wooden table',
  'alt.branches-plants': 'Dried branches and plants in the shop',
  'alt.plants-wood': 'Plants and flowers next to old timber',
  'alt.flowers-plants': 'Hydrangea, pink flowers and green plants in the shop',
  'alt.dried-flowers': 'A bunch of dried flowers',
  'alt.pendant-bust': 'Pendant necklace on a white bust in a wooden niche',
  'alt.hand-bracelet': 'Bracelets and rings worn on a hand in front of dried flowers',
}

let current: Lang = 'hu'
const huHtml = new Map<Element, string>()
const huAttr = new Map<string, string>() // „elem-index|attr” → magyar érték
const metaHu: Record<string, string> = {}

export function currentLang(): Lang {
  return current
}

function attrTargets(attr: string): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[${attr}]`))
}

function remember(): void {
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => huHtml.set(el, el.innerHTML))
  for (const attr of ['alt', 'aria']) {
    attrTargets(`data-i18n-${attr}`).forEach((el, i) => {
      const real = attr === 'aria' ? 'aria-label' : 'alt'
      huAttr.set(`${attr}${i}`, el.getAttribute(real) ?? '')
    })
  }
  metaHu.title = document.title
  metaHu.desc = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''
  metaHu.ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? ''
  metaHu.ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content') ?? ''
}

function setMeta(lang: Lang): void {
  const pick = (k: string): string => (lang === 'en' ? EN[`meta.${k}`] : metaHu[k])
  document.title = pick('title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', pick('desc'))
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', pick('ogTitle'))
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', pick('ogDesc'))
}

export function setLang(lang: Lang, persist = true): void {
  current = lang
  document.documentElement.lang = lang
  huHtml.forEach((hu, el) => {
    const key = el.getAttribute('data-i18n') ?? ''
    el.innerHTML = lang === 'en' && key in EN ? EN[key] : hu
  })
  for (const attr of ['alt', 'aria']) {
    const real = attr === 'aria' ? 'aria-label' : 'alt'
    attrTargets(`data-i18n-${attr}`).forEach((el, i) => {
      const key = el.getAttribute(`data-i18n-${attr}`) ?? ''
      const val = lang === 'en' && key in EN ? EN[key] : (huAttr.get(`${attr}${i}`) ?? '')
      el.setAttribute(real, val)
    })
  }
  setMeta(lang)
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
  if (persist) {
    try { localStorage.setItem(KEY, lang) } catch { /* privát mód: nem baj */ }
  }
  window.dispatchEvent(new CustomEvent('sharika:lang', { detail: lang }))
}

export function initLang(): void {
  remember()
  let lang: Lang = 'hu'
  const q = new URLSearchParams(location.search).get('lang')
  if (q === 'en' || q === 'hu') lang = q
  else {
    try {
      const s = localStorage.getItem(KEY)
      if (s === 'en' || s === 'hu') lang = s
    } catch { /* privát mód */ }
  }
  if (lang === 'en') setLang('en', false)
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.addEventListener('click', () => setLang(b.dataset.lang === 'en' ? 'en' : 'hu'))
  })
}
