import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDict, href, loc, LANGS, OG_LOCALE, DEFAULT_LANG, type Lang } from './i18n'
import { site, allPaths, pic, idsOf, tierOf, pairs, SERVICES, SERVICE_PRICES, UNIVERSES, type Service, type Universe } from './content'
import copy from '@/content/copy.json'
import prices from '@/content/prices.json'
import texts from '@/content/texts.json'
import Reveal from '@/components/Reveal'
import Hero from '@/components/Hero'
import Hang, { type HangItem, type Labels } from '@/components/Lightbox'
import Photo from '@/components/Photo'
import ContactForm from '@/components/ContactForm'
import { Rooms, Films, Invite, ROMAN } from '@/components/ui'

export const staticSlugs = () => allPaths().map(slug => ({ slug }))
const abs = (lang: Lang, rest: string[]) => site.baseUrl + href(lang, '/' + rest.join('/'))
const isUniverse = (s: string): s is Universe => (UNIVERSES as readonly string[]).includes(s)
const isService = (s: string): s is Service => (SERVICES as readonly string[]).includes(s)
const anchor = (lang: Lang, path: string, hash: string) => href(lang, path) + '#' + hash
const room = (u: Universe, lang: Lang) => loc(copy.rooms[u].name, lang)!
const serviceTitle = (s: Service, lang: Lang) => loc(copy.services.items[s].title, lang)!
const labelsOf = (lang: Lang): Labels => {
  const d = getDict(lang)
  return { close: d.lightbox.close, prev: d.lightbox.prev, next: d.lightbox.next, counter: d.lightbox.counter, open: d.project.openImage }
}

/* ---------- métadonnées (SEO) ---------- */
export function pageMetadata(lang: Lang, rest: string[] = []): Metadata {
  const d = getDict(lang)
  let title = d.meta.siteTitle, description = d.meta.siteDescription
  let og = 'home'
  const [a, b] = rest
  if (a === 'portfolio' && !b) ({ title, description } = d.meta.pages.portfolio)
  if (a === 'services' && !b) ({ title, description } = d.meta.pages.services)
  if (a === 'about') ({ title, description } = d.meta.pages.about)
  if (a === 'contact') ({ title, description } = d.meta.pages.contact)
  if (a === 'portfolio' && b) {
    if (!isUniverse(b)) return {}
    title = `${room(b, lang)} — ${loc(copy.rooms[b].sub, lang)}`; description = `${loc(copy.rooms[b].text, lang)} Anthony Saez, Budapest.`
    if (b !== 'art-of-nude') og = b
  }
  if (a === 'services' && b) {
    if (!isService(b)) return {}
    title = `${serviceTitle(b, lang)} — Budapest`
    description = b === 'artistic' || b === 'editing' ? loc(copy.services.items[b].lead, lang)! : d.services.items.find(i => i.slug === b)!.lead
  }
  const languages: Record<string, string> = Object.fromEntries(LANGS.map(l => [l, abs(l, rest)]))
  languages['x-default'] = abs(DEFAULT_LANG, rest)
  const image = `/photos/og-${og}.jpg`
  return {
    metadataBase: new URL(site.baseUrl),
    title: rest.length ? { absolute: `${title} | Anthony Saez` } : { absolute: title },
    description,
    alternates: { canonical: abs(lang, rest), languages },
    openGraph: { type: 'website', siteName: 'Anthony Saez', title, description, url: abs(lang, rest), locale: OG_LOCALE[lang], images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/* ---------- routage ---------- */
export function renderPage(lang: Lang, rest: string[] = []) {
  const [a, b, c] = rest
  if (c) notFound()
  if (!a) return <Home lang={lang} />
  if (a === 'portfolio') {
    if (!b) return <Portfolio lang={lang} />
    if (b === 'interiors') return <Interiors lang={lang} />
    if (b === 'portraits') return <Portraits lang={lang} />
    if (b === 'landscapes') return <Landscapes lang={lang} />
    if (b === 'art-of-nude') return <Nude lang={lang} />
    notFound()
  }
  if (a === 'services') {
    if (!b) return <Services lang={lang} />
    if (isService(b)) return <ServiceDetail lang={lang} s={b} />
    notFound()
  }
  if (a === 'about' && !b) return <About lang={lang} />
  if (a === 'contact' && !b) return <Contact lang={lang} />
  notFound()
}

export function NotFoundView({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  return (
    <section className="wrap flex min-h-[70vh] flex-col justify-center py-40">
      <h1 className="d-lg">{d.notFound.title}</h1>
      <p className="lead mt-6">{d.notFound.text}</p>
      <Link href={href(lang)} className="btn mt-10 self-start">{d.notFound.link}</Link>
    </section>
  )
}

const QUOTES: Record<Lang, [string, string]> = { en: ['“', '”'], fr: ['«\u00a0', '\u00a0»'], hu: ['„', '”'] }

/* ---------- accueil : le hall ---------- */
const SELECTED: [string, string, Universe][] = [
  ['land-img-5893', 'lg:col-span-7', 'landscapes'],
  ['port-portrait-11', 'lg:col-span-4 lg:col-start-9 lg:mt-40', 'portraits'],
  ['app-fullsizerender-b', 'lg:col-span-4 lg:col-start-2 lg:-mt-24', 'interiors'],
  ['app-img-2208', 'lg:col-span-6 lg:col-start-7 lg:mt-16', 'interiors'],
  ['land-img-1853', 'lg:col-span-12', 'landscapes'],
  ['port-portrait-02', 'lg:col-span-4 lg:col-start-3', 'portraits'],
  ['app-img-2874', 'lg:col-span-5 lg:col-start-8 lg:mt-28', 'interiors'],
]

function Home({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  const slides = [
    { p: pic('land-img-8678', lang), position: '58% 50%', room: room('landscapes', lang) },
    { p: pic('app-img-7797', lang), position: '45% 50%', room: room('interiors', lang) },
    { p: pic('land-img-5977', lang), position: '62% 50%', room: room('landscapes', lang) },
  ]
  return (
    <>
      <Hero slides={slides} labels={{ pause: loc(copy.pause, lang)!, play: loc(copy.play, lang)! }}>
        <div className="wrap relative flex h-full flex-col justify-end pb-24 pt-28">
          <h1 className="name hero-in"><span>Anthony</span> <span>Saez</span></h1>
          <div className="hero-in mt-6 flex flex-col gap-5 border-t border-bone/30 pt-5 md:flex-row md:items-end md:justify-between" style={{ animationDelay: '.55s' }}>
            <p className="max-w-md text-[15px] leading-relaxed">{d.home.role}. {d.hero.sub}</p>
            <a href="#rooms" className="link">{loc(copy.scroll, lang)}</a>
          </div>
        </div>
      </Hero>

      <section className="room-plaster overflow-hidden">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <Reveal className="self-center pt-20 sm:pt-28 lg:col-span-6 lg:py-32">
            <h2 className="d-lg">{loc(texts.portrait.title, lang)}</h2>
            <p className="lead mt-8 max-w-xl">{loc(texts.portrait.text, lang)}</p>
            <Link href={href(lang, '/about')} className="link mt-8">{d.nav.about}</Link>
          </Reveal>
          <div className="self-end lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/site/anthony-cutout.webp" alt={d.about.portraitAlt} width={1100} height={1100} loading="lazy" decoding="async" className="mx-auto block w-full max-w-[640px]" />
          </div>
        </div>
      </section>

      <section id="rooms" className="scroll-mt-[72px]">
        <h2 className="wrap d-md py-14 sm:py-20">{loc(copy.roomsTitle, lang)}</h2>
        <Rooms lang={lang} />
      </section>

      <section className="section">
        <div className="wrap">
          <div className="flex flex-wrap items-baseline justify-between gap-6">
            <h2 className="d-lg">{d.selected.title}</h2>
            <Link href={href(lang, '/portfolio')} className="link">{d.selected.all}</Link>
          </div>
          <Hang labels={labelsOf(lang)} className="mt-14 grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:items-start"
            items={SELECTED.map(([id, className, u]) => ({ ...pic(id, lang), className, caption: room(u, lang), sizes: '(min-width: 1024px) 50vw, 100vw' }))} />
        </div>
      </section>

      <section className="section room-plaster">
        <div className="wrap">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <h2 className="d-lg lg:col-span-7">{loc(copy.approachTitle, lang)}</h2>
            <p className="lead self-end lg:col-span-5">{d.intro.p2}</p>
          </Reveal>
          <div className="mt-16"><Pair lang={lang} k={0} /></div>
          <ol className="mt-16 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {d.approach.items.map((it, i) => (
              <li key={it.t} className="border-t rule pt-5">
                <span className="d-sm text-mute">{i + 1}</span>
                <h3 className="d-sm mt-2">{it.t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-mute">{it.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="flex flex-wrap items-baseline justify-between gap-6">
            <h2 className="d-lg">{d.services.eyebrow}</h2>
            <a href={anchor(lang, '/services', 'prices')} className="btn">{loc(prices.cta, lang)}</a>
          </div>
          <ul className="mt-12">
            {SERVICES.map(s => {
              const g = SERVICE_PRICES[s][0]
              const price = g === undefined ? undefined : loc(prices.groups[g].items[0].price, lang)
              return (
                <li key={s} className="border-t rule last:border-b">
                  <Link href={href(lang, `/services/${s}`)} className="index-row">
                    <span className="d-md min-w-0">{serviceTitle(s, lang)}</span>
                    <span className="shrink-0 whitespace-nowrap text-sm text-mute">
                      {price ? (lang === 'hu' ? `${price} ${loc(prices.from, lang)}` : `${loc(prices.from, lang)} ${price}`) : loc(copy.services.onQuote, lang)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section border-t rule">
        <div className="wrap">
          <h2 className="d-lg">{loc(copy.filmTitle, lang)}</h2>
          <p className="lead mt-4 mb-12">{loc(copy.filmText, lang)}</p>
          <Films lang={lang} play={d.project.video} limit={1} />
          <Link href={href(lang, '/portfolio/interiors')} className="link mt-8">{loc(copy.moreFilms, lang)}</Link>
        </div>
      </section>

      <section className="section room-plaster">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="d-md">{loc(texts.scene.title, lang)}</h2>
            <p className="lead mt-6">{loc(texts.scene.text, lang)}</p>
          </Reveal>
          <Reveal className="lg:col-span-6 lg:col-start-7">
            <blockquote className="d-lg italic">{QUOTES[lang][0]}{loc(texts.quote, lang)}{QUOTES[lang][1]}</blockquote>
            <p className="mt-6 text-mute">Anthony Saez</p>
          </Reveal>
        </div>
      </section>

      <Invite lang={lang} d={d} />
    </>
  )
}

/** Avant / après : deux vues de la même pièce, côte à côte (les cadrages diffèrent, pas de curseur). */
function Pair({ lang, k }: { lang: Lang; k: number }) {
  const [before, after] = pairs[k]
  const sizes = '(min-width: 768px) 50vw, 100vw'
  return (
    <Hang labels={labelsOf(lang)} className="diptych"
      items={[{ ...pic(before, lang), caption: loc(copy.before, lang), sizes }, { ...pic(after, lang), caption: loc(copy.after, lang), sizes }]} />
  )
}

/* ---------- portfolio : le plan des salles ---------- */
function Portfolio({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  return (
    <>
      <header className="wrap flex flex-wrap items-baseline justify-between gap-4 pb-8 pt-28 sm:pt-32">
        <h1 className="d-lg">{d.nav.portfolio}</h1>
        <p className="d-sm text-mute">{loc(copy.roomsTitle, lang)}</p>
      </header>
      <Rooms lang={lang} level="h2" detail />
      <Invite lang={lang} d={d} />
    </>
  )
}

function RoomHead({ u, lang }: { u: Universe; lang: Lang }) {
  return (
    <>
      <p className="label text-mute">{loc(copy.room, lang)} {ROMAN[u]}</p>
      <h1 className="d-xl mt-4">{room(u, lang)}</h1>
      <p className="lead mt-6 max-w-md">{loc(copy.rooms[u].text, lang)}</p>
    </>
  )
}

function OtherRooms({ lang, current }: { lang: Lang; current: Universe }) {
  return (
    <nav aria-label={loc(copy.otherRooms, lang)} className="border-t rule">
      <h2 className="wrap d-md py-12">{loc(copy.otherRooms, lang)}</h2>
      <Rooms lang={lang} only={UNIVERSES.filter(u => u !== current)} />
    </nav>
  )
}

/** Rangées justifiées : chaque photo garde ses proportions, les rangées remplissent la largeur (hauteur visée : --row). */
function rows(ids: string[], lang: Lang, h: number, wide: (id: string) => boolean = () => false): HangItem[] {
  return ids.map(id => {
    const p = pic(id, lang); const r = p.w / p.h
    return { ...p, style: wide(id) ? { flex: '1 0 100%' } : { flexGrow: r, flexBasis: `calc(var(--row) * ${r.toFixed(4)})` }, sizes: wide(id) ? '100vw' : `(min-width: 640px) ${Math.round(r * h * 1.3)}px, 100vw` }
  })
}

/* ---------- salle I : Home Staging (mur clair, grille d'architecte) ---------- */
function Interiors({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  const after = new Set(pairs.map(p => p[1]))
  return (
    <div className="room-plaster">
      <header className="grid lg:min-h-[100svh] lg:grid-cols-12">
        <div className="self-end px-[var(--gutter)] pb-14 pt-36 lg:col-span-5"><RoomHead u="interiors" lang={lang} /></div>
        <div className="relative min-h-[60svh] lg:col-span-7">
          <Photo p={pic('app-img-2215', lang)} sizes="(min-width: 1024px) 60vw, 100vw" eager position="62% 50%" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <h2 className="d-lg max-w-[18ch]">{loc(copy.baTitle, lang)}</h2>
          <p className="lead mt-6 max-w-xl">{loc(copy.baText, lang)}</p>
          <div className="mt-14 space-y-12">{pairs.map((_, k) => <Pair key={k} lang={lang} k={k} />)}</div>
          <a href={anchor(lang, '/services', 'real-estate')} className="link mt-10">{serviceTitle('real-estate', lang)}</a>
        </div>
      </section>

      {(['living', 'dining', 'bedroom', 'bathroom', 'terrace'] as const).map(ch => (
        <section key={ch} className="border-t rule py-16 sm:py-24">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <h2 className="d-md self-start lg:sticky lg:top-28 lg:col-span-3">{loc(copy.chapters[ch], lang)}</h2>
            <div className="min-w-0 lg:col-span-9">
              <Hang labels={labelsOf(lang)} className="hang-rows [--row:170px] sm:[--row:300px]" items={rows(idsOf('interiors', ch).filter(id => !after.has(id)), lang, 300)} />
            </div>
          </div>
        </section>
      ))}

      <section className="section border-t rule">
        <div className="wrap">
          <h2 className="d-lg">{loc(copy.filmTitle, lang)}</h2>
          <p className="lead mt-4 mb-12">{loc(copy.filmText, lang)}</p>
          <Films lang={lang} play={d.project.video} />
        </div>
      </section>

      <section className="section border-t rule">
        <div className="wrap">
          <h2 className="d-md">{loc(copy.worksTitle, lang)}</h2>
          <p className="mt-4 mb-10 max-w-xl text-mute">{loc(copy.worksText, lang)}</p>
          <Hang labels={labelsOf(lang)} className="hang-rows [--row:120px] sm:[--row:190px]" items={rows(idsOf('interiors', 'works'), lang, 190)} />
        </div>
      </section>

      <OtherRooms lang={lang} current="interiors" />
      <Invite lang={lang} d={d} />
    </div>
  )
}

/* ---------- salle II : Portraits (terre d'ombre, colonnes décalées) ---------- */
const PORTRAIT_HANG = [
  'lg:col-span-8', 'lg:col-span-4 lg:mt-48', 'lg:col-span-4 lg:col-start-2', 'lg:col-span-5 lg:col-start-7 lg:mt-24',
  'lg:col-span-4', 'lg:col-span-4 lg:mt-32', 'lg:col-span-4 lg:mt-16', 'lg:col-span-5 lg:col-start-2',
  'lg:col-span-4 lg:col-start-8 lg:mt-40', 'lg:col-span-4', 'lg:col-span-4 lg:col-start-7 lg:mt-20',
]

function Portraits({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  const ids = idsOf('portraits').filter(id => id !== 'port-portrait-10')
  return (
    <div className="room-umber">
      <header className="grid lg:min-h-[100svh] lg:grid-cols-2">
        <div className="order-2 self-end px-[var(--gutter)] py-14 lg:order-1"><RoomHead u="portraits" lang={lang} /></div>
        <div className="relative order-1 min-h-[75svh] lg:order-2">
          <Photo p={pic('port-portrait-10', lang)} sizes="(min-width: 1024px) 50vw, 100vw" eager position="50% 28%" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
        </div>
      </header>
      <section className="section" aria-label={d.project.gallery}>
        <Hang labels={labelsOf(lang)} className="wrap grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-12 lg:items-start lg:gap-y-24"
          items={ids.map((id, i) => ({ ...pic(id, lang), className: `${i === 0 ? 'col-span-2' : ''} ${PORTRAIT_HANG[i % PORTRAIT_HANG.length]}`, sizes: i === 0 ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 36vw, 50vw' }))} />
        <p className="wrap mt-20"><a href={anchor(lang, '/services', 'portraits')} className="link">{serviceTitle('portraits', lang)}</a></p>
      </section>
      <OtherRooms lang={lang} current="portraits" />
      <Invite lang={lang} d={d} />
    </div>
  )
}

/* ---------- salle III : Paysages (crépuscule, panoramas et air) ---------- */
function Landscapes({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  const opening = 'land-img-3023'
  return (
    <div className="room-dusk">
      <header className="relative flex h-[100svh] min-h-[560px] items-end overflow-hidden">
        <Photo p={pic(opening, lang)} sizes="100vw" eager position="45% 50%" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="hero-veil" />
        <div className="wrap relative pb-14 text-center [&_.lead]:mx-auto"><RoomHead u="landscapes" lang={lang} /></div>
      </header>
      {(['dusk', 'water', 'moments'] as const).map(ch => (
        <section key={ch} className="py-16 sm:py-28">
          <h2 className="wrap d-md text-center">{loc(copy.chapters[ch], lang)}</h2>
          <div aria-hidden className="mx-auto mt-6 mb-12 h-px w-24 bg-light/60" />
          <div className="wrap">
            <Hang labels={labelsOf(lang)} className={`hang-rows hang-air ${ch === 'moments' ? 'mx-auto max-w-5xl [--row:170px] sm:[--row:240px]' : '[--row:190px] sm:[--row:400px]'}`}
              items={rows(idsOf('landscapes', ch).filter(id => id !== opening), lang, ch === 'moments' ? 240 : 400, id => tierOf(id) === 'A')} />
          </div>
        </section>
      ))}
      <OtherRooms lang={lang} current="landscapes" />
      <Invite lang={lang} d={d} />
    </div>
  )
}

/* ---------- salle IV : Art of Nude (noir ; aucune image tant qu'il n'y en a pas d'autorisée) ---------- */
function Nude({ lang }: { lang: Lang }) {
  const n = copy.nude
  return (
    <div className="room-night">
      <header className="relative flex min-h-[100svh] items-end overflow-hidden">
        <div aria-hidden className="sculpt" />
        <div className="wrap relative pb-16 pt-36"><RoomHead u="art-of-nude" lang={lang} /></div>
      </header>
      <section className="section">
        <div className="wrap max-w-3xl">
          <p className="d-sm sm:text-[2rem]">{loc(n.intro, lang)}</p>
          <dl className="mt-24 space-y-14">
            {n.points.map(p => <Reveal key={p.t.en}><dt className="d-sm">{loc(p.t, lang)}</dt><dd className="lead mt-3 text-mute">{loc(p.d, lang)}</dd></Reveal>)}
          </dl>
          <p className="mt-24 border-t rule pt-6 text-mute">{loc(n.status, lang)}</p>
          <Link href={href(lang, '/contact')} className="btn mt-8">{loc(n.cta, lang)}</Link>
        </div>
      </section>
      <OtherRooms lang={lang} current="art-of-nude" />
    </div>
  )
}

/* ---------- services ---------- */
const SERVICE_PHOTO: Partial<Record<Service, string>> = { 'real-estate': 'app-img-2874', portraits: 'port-portrait-09', artistic: 'land-img-5977', editing: 'land-img-8678' }

function ServiceBlock({ lang, s, solo }: { lang: Lang; s: Service; solo?: boolean }) {
  const d = getDict(lang); const c = copy.services
  const base = d.services.items.find(i => i.slug === s)
  const art = s === 'editing' ? c.items.editing : c.items.artistic
  const lead = base ? base.lead : loc(art.lead, lang)!
  const desc = base ? base.desc : loc(art.desc, lang)!
  const receive = base ? base.deliverables : art.deliverables.map(x => loc(x, lang)!)
  const it = c.items[s]
  const photo = SERVICE_PHOTO[s]
  const H = solo ? 'h1' : 'h2'
  return (
    <section id={s} className="section scroll-mt-16 border-t rule">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="self-start lg:sticky lg:top-28 lg:col-span-5">
          <H className="d-lg">{serviceTitle(s, lang)}</H>
          {photo && <div className="mt-10 max-w-md"><Photo p={pic(photo, lang)} sizes="(min-width: 1024px) 36vw, 100vw" className="block h-auto w-full" /></div>}
        </div>
        <div className="min-w-0 lg:col-span-6 lg:col-start-7">
          <p className="d-sm">{lead}</p>
          <dl className="mt-12">
            <div className="fact"><dt>{loc(c.offered, lang)}</dt><dd>{desc}</dd></div>
            <div className="fact"><dt>{loc(c.forWho, lang)}</dt><dd>{loc(it.forWho, lang)}</dd></div>
            <div className="fact"><dt>{loc(c.problem, lang)}</dt><dd>{loc(it.problem, lang)}</dd></div>
            <div className="fact"><dt>{loc(c.receive, lang)}</dt><dd><ul className="space-y-1">{receive.map(x => <li key={x}>{x}</li>)}</ul></dd></div>
            <div className="fact"><dt>{loc(c.process, lang)}</dt><dd><ol className="list-decimal space-y-1 pl-5">{it.process.map(x => <li key={x.en}>{loc(x, lang)}</li>)}</ol></dd></div>
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={href(lang, '/contact')} className="btn btn-solid">{d.services.cta}</Link>
            {!solo && <Link href={href(lang, `/services/${s}`)} className="btn">{loc(c.more, lang)}</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}

function Prices({ lang, only }: { lang: Lang; only?: number[] }) {
  const d = getDict(lang)
  const groups = prices.groups.map((g, i) => ({ g, i })).filter(x => !only || only.includes(x.i))
  return (
    <section id="prices" className="section room-plaster scroll-mt-16">
      <div className="wrap">
        <h2 className="d-lg">{loc(prices.title, lang)}</h2>
        {!only && (
          <nav aria-label={loc(prices.title, lang)} className="mt-10 flex flex-wrap gap-x-6">
            {groups.map(({ g, i }) => <a key={i} href={`#prices-${i}`} className="link">{loc(g.title, lang)}</a>)}
          </nav>
        )}
        <div className="mt-14 grid gap-x-12 gap-y-20 lg:grid-cols-2">
          {groups.map(({ g, i }) => (
            <div key={i} id={`prices-${i}`} className="min-w-0 scroll-mt-24">
              <h3 className="d-md">{loc(g.title, lang)}</h3>
              {'note' in g && g.note && <p className="mt-4 text-[15px] leading-relaxed text-mute">{loc(g.note, lang)}</p>}
              <ul className="mt-6">
                {g.items.map(item => (
                  <li key={item.name.en} className="border-t rule py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <span className="font-medium">{loc(item.name, lang)}</span>
                      <span className="d-sm whitespace-nowrap">{loc(item.price, lang)}</span>
                    </div>
                    {item.lines.map(l => <p key={l.en} className="mt-1 text-sm leading-relaxed text-mute">{loc(l, lang)}</p>)}
                  </li>
                ))}
              </ul>
              {'includes' in g && g.includes && (
                <>
                  <h4 className="border-t rule pt-5 text-sm font-semibold">{loc(prices.includesTitle, lang)}</h4>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-mute">{g.includes.map(x => <li key={x.en}>{loc(x, lang)}</li>)}</ul>
                </>
              )}
            </div>
          ))}
        </div>
        <Link href={href(lang, '/contact')} className="btn btn-solid mt-16">{d.hero.cta2}</Link>
      </div>
    </section>
  )
}

function Services({ lang }: { lang: Lang }) {
  const d = getDict(lang); const c = copy.services
  return (
    <>
      <header className="wrap pb-16 pt-36 sm:pt-44">
        <h1 className="d-xl max-w-[14ch]">{loc(c.title, lang)}</h1>
        <p className="lead mt-8 max-w-xl">{loc(c.intro, lang)}</p>
        <nav aria-label={d.services.eyebrow} className="mt-10 flex flex-col items-start sm:flex-row sm:flex-wrap sm:gap-x-8">
          {SERVICES.map(s => <a key={s} href={`#${s}`} className="link">{serviceTitle(s, lang)}</a>)}
          <a href="#prices" className="link text-light">{loc(prices.title, lang)}</a>
        </nav>
      </header>
      {SERVICES.map(s => <ServiceBlock key={s} lang={lang} s={s} />)}
      <Prices lang={lang} />
      <Invite lang={lang} d={d} />
    </>
  )
}

function ServiceDetail({ lang, s }: { lang: Lang; s: Service }) {
  const d = getDict(lang)
  return (
    <>
      <div className="h-24" />
      <ServiceBlock lang={lang} s={s} solo />
      {SERVICE_PRICES[s].length > 0 && <Prices lang={lang} only={SERVICE_PRICES[s]} />}
      <div className="wrap py-16"><Link href={href(lang, '/services')} className="btn">{d.services.allServices}</Link></div>
    </>
  )
}

/* ---------- à propos ---------- */
function About({ lang }: { lang: Lang }) {
  const d = getDict(lang); const a = d.about
  return (
    <>
      <header className="room-plaster">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="self-center pb-4 pt-36 lg:col-span-6 lg:py-40">
            <h1 className="d-xl">{a.eyebrow}</h1>
            <p className="d-md mt-8">{a.lead}</p>
          </div>
          <div className="self-end lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/site/anthony-cutout.webp" alt={a.portraitAlt} width={1100} height={1100} fetchPriority="high" className="mx-auto block w-full max-w-[640px] lg:pt-24" />
          </div>
        </div>
      </header>
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="d-md">{loc(texts.portrait.title, lang)}</h2>
            <p className="lead mt-6">{loc(texts.portrait.text, lang)}</p>
          </Reveal>
          <Reveal className="space-y-6 text-lg leading-relaxed lg:col-span-6 lg:col-start-7">
            <p>{a.p1}</p><p>{a.p2}</p><p>{a.p3}</p>
            <Link href={href(lang, '/contact')} className="btn btn-solid mt-4">{a.cta}</Link>
          </Reveal>
        </div>
      </section>
      <section className="section border-t rule">
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <div><h2 className="d-md mb-8">{a.factsTitle}</h2><dl>{a.facts.map(f => <div key={f.k} className="fact"><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></div>
          <div><h2 className="d-md mb-8">{a.skillsTitle}</h2><ul>{a.skills.map(s => <li key={s} className="d-sm border-t rule py-4">{s}</li>)}</ul></div>
        </div>
      </section>
      <Invite lang={lang} d={d} />
    </>
  )
}

/* ---------- contact ---------- */
function Contact({ lang }: { lang: Lang }) {
  const d = getDict(lang); const c = d.contact
  const form = { ...c, categories: [...c.categories.slice(0, -1), serviceTitle('artistic', lang), serviceTitle('editing', lang), c.categories[c.categories.length - 1]] }
  return (
    <>
      <header className="wrap pb-6 pt-36 sm:pt-44">
        <h1 className="d-xl max-w-[12ch]">{c.title}</h1>
        <p className="lead mt-8 max-w-xl">{c.intro}</p>
      </header>
      <section className="section">
        <div className="wrap grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7"><ContactForm c={form} endpoint={site.formEndpoint} lang={lang} /></div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-mute">{d.brand.tagline}</p>
            <p className="mt-4">{c.based}</p>
            {site.email && <p className="mt-10 text-mute">{c.direct}<br /><a className="link text-bone" href={`mailto:${site.email}`}>{site.email}</a></p>}
            {site.phone && <p><a className="link" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></p>}
            {site.instagram && <p><a className="link" href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></p>}
          </div>
        </div>
      </section>
    </>
  )
}
