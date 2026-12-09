import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDict, href, loc, LANGS, OG_LOCALE, DEFAULT_LANG, type Lang } from './i18n'
import collections from '@/content/collections.json'
import { site, getProjects, getProject, allPaths, AREAS, AREA_IMAGE, SERVICE_ONLY, type Area, type Img } from './content'
import Reveal from '@/components/Reveal'
import HeroFx from '@/components/HeroFx'
import Gallery from '@/components/Lightbox'
import BeforeAfter from '@/components/BeforeAfter'
import VideoBlock from '@/components/VideoBlock'
import ContactForm from '@/components/ContactForm'
import { PageHero, CtaBand, ProjectCard, AreaCard } from '@/components/ui'

export const staticSlugs = () => allPaths().map(slug => ({ slug }))
const abs = (lang: Lang, rest: string[]) => site.baseUrl + href(lang, '/' + rest.join('/'))

/* ---------- métadonnées (SEO) ---------- */
export function pageMetadata(lang: Lang, rest: string[] = []): Metadata {
  const d = getDict(lang)
  let title = d.meta.siteTitle, description = d.meta.siteDescription
  let image = '/images/site/og.jpg'
  const [a, b] = rest
  if (a === 'portfolio' && !b) ({ title, description } = d.meta.pages.portfolio)
  if (a === 'services' && !b) ({ title, description } = d.meta.pages.services)
  if (a === 'about') ({ title, description } = d.meta.pages.about)
  if (a === 'contact') ({ title, description } = d.meta.pages.contact)
  if (a === 'portfolio' && b) {
    const p = getProject(b); if (!p) return {}
    title = `${loc(p.title, lang)} — ${d.portfolio.cat[p.category]}`; description = loc(p.summary, lang) || description; image = p.cover
  }
  if (a === 'services' && b) {
    const it = d.services.items.find(i => i.slug === b); if (!it) return {}
    title = `${it.title} — Budapest`; description = it.lead; image = AREA_IMAGE[b as Area].src
  }
  const languages: Record<string, string> = Object.fromEntries(LANGS.map(l => [l, abs(l, rest)]))
  languages['x-default'] = abs(DEFAULT_LANG, rest)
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
  if (a === 'portfolio') return b ? <ProjectPage lang={lang} slug={b} /> : <Portfolio lang={lang} />
  if (a === 'services') return b ? <ServiceDetail lang={lang} area={b} /> : <Services lang={lang} />
  if (a === 'about' && !b) return <About lang={lang} />
  if (a === 'contact' && !b) return <Contact lang={lang} />
  notFound()
}

export function NotFoundView({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  return (
    <section className="wrap flex min-h-[70vh] flex-col justify-center py-40">
      <h1 className="h-xl">{d.notFound.title}</h1>
      <p className="lead mt-6">{d.notFound.text}</p>
      <Link href={href(lang)} className="btn mt-10 self-start">{d.notFound.link}</Link>
    </section>
  )
}

/* ---------- accueil ---------- */
function Home({ lang }: { lang: Lang }) {
  const d = getDict(lang); const h = d.home
  const featured = getProjects().filter(p => p.featured).slice(0, 3)
  const cards = featured.length ? featured : getProjects().slice(0, 3)
  const cover = cards[0]?.cover
  return (
    <>
      <section className="hero2">
        <div className="hero2-word hero2-fade" aria-hidden="true">{h.bigWord}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero2-photo hero2-fade" src="/images/site/anthony-cutout.webp" alt={d.about.portraitAlt} width={1100} height={1100} fetchPriority="high" style={{ animationDelay: '.15s' }} />
        <div className="hero2-shade" />
        <div className="wrap hero2-body">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="hero2-in lg:col-span-5" style={{ animationDelay: '.3s' }}>
              <p className="font-display text-[clamp(1.5rem,2.6vw,2.4rem)] italic leading-none text-bone/90">{h.hello}</p>
              <h1 className="hero2-name mt-3">Anthony<br />Saez</h1>
              <p className="mt-5 text-[clamp(.8rem,1.1vw,1rem)] font-semibold uppercase tracking-[0.08em] text-crimson">{h.role}</p>
              <p className="mt-4 max-w-[27rem] text-[15px] leading-relaxed text-sand/90 [text-shadow:0_1px_12px_rgba(0,0,0,.9)]">{h.blurb}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href={href(lang, '/portfolio')} className="btn btn-solid">{d.hero.cta}</Link>
                <Link href={href(lang, '/contact')} className="btn">{d.hero.cta2}</Link>
              </div>
              <p className="mt-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-sand/70"><span aria-hidden className="inline-block h-2 w-2 rounded-full bg-crimson" />{h.available}</p>
            </div>
            <div className="hero2-in hidden lg:col-span-3 lg:col-start-10 lg:block" style={{ animationDelay: '.45s' }}>
              <p className="mb-8 flex items-start gap-3 text-[13px] leading-snug text-sand/85"><span aria-hidden className="mt-0.5 text-crimson">✦</span>{d.hero.sub}</p>
              <div className="hero2-stats">
                {h.stats.map(st => <div key={st.l} className="hero2-stat"><b>{st.n}</b><span>{st.l}</span></div>)}
              </div>
            </div>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t hair pt-6 lg:hidden">
            {h.stats.map(st => <div key={st.l}><dt className="font-impact text-3xl leading-none text-crimson">{st.n}</dt><dd className="mt-2 text-[10px] uppercase leading-snug tracking-[0.14em] text-stone">{st.l}</dd></div>)}
          </dl>
        </div>
        <HeroFx />
      </section>

      <section className="border-y hair py-14 sm:py-20">
        <div className="wrap">
          <Reveal className="flex items-center gap-6"><h2 className="h-cap whitespace-nowrap">{h.projectsTitle}</h2><span className="h-px flex-1 bg-bone/15" /><Link href={href(lang, '/portfolio')} className="hidden whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.2em] text-sand hover:text-crimson sm:inline">{h.viewAll} →</Link></Reveal>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            {cards.map((p, i) => (
              <Reveal key={p.slug} delay={i * 100}>
                <Link href={href(lang, `/portfolio/${p.slug}`)} className="proj-card group block">
                  <div className="relative aspect-[16/10] overflow-hidden border border-bone/15 bg-anthracite">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.cover} alt={loc(p.coverAlt, lang) || ''} loading="lazy" decoding="async" className="proj-img h-full w-full object-cover" />
                    {p.placeholder && <span className="badge absolute left-3 top-3">{d.portfolio.placeholder}</span>}
                  </div>
                  <div className="mt-5 flex items-start gap-4">
                    <span className="num-red text-[2.4rem]">0{i + 1}</span>
                    <div className="min-w-0 flex-1 pt-1"><h3 className="text-[13px] font-semibold uppercase tracking-[0.08em]">{loc(p.title, lang)}</h3><p className="mt-1 text-xs text-stone">{d.portfolio.cat[p.category]}</p></div>
                    <span aria-hidden className="proj-arrow pt-1 text-xl text-sand">→</span>
                  </div>
                </Link>
              </Reveal>
            ))}
            {cards.length < 3 && (
              <Reveal delay={cards.length * 100}>
                <Link href={href(lang, '/portfolio')} className="proj-card group flex h-full min-h-[220px] flex-col justify-between border border-dashed border-bone/25 p-6">
                  <span className="num-red text-[2.4rem]">0{cards.length + 1}</span>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em]">{d.portfolio.emptyCat}</p>
                  <span aria-hidden className="proj-arrow text-xl text-sand">→</span>
                </Link>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      <section className="border-y hair py-14 sm:py-20" id="gallery">
        <div className="wrap">
          <Reveal className="flex items-center gap-6"><h2 className="h-cap whitespace-nowrap">{h.gallery.title}</h2><span className="h-px flex-1 bg-bone/15" /><span className="hidden whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-stone sm:inline">{h.gallery.hint}</span></Reveal>
          <Reveal className="mt-10 max-w-2xl"><h3 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight">{h.gallery.aptTitle}</h3><p className="mt-3 text-sm leading-relaxed text-stone">{h.gallery.aptText}</p></Reveal>
          <Reveal className="mt-8"><Gallery variant="mosaic" labels={{ close: d.lightbox.close, prev: d.lightbox.prev, next: d.lightbox.next, counter: d.lightbox.counter, open: d.project.openImage }} images={collections.appartment.map((c, k) => ({ src: c.src, w: c.w, h: c.h, alt: h.gallery.altApt.replace('{n}', String(k + 1)).replace('{total}', String(collections.appartment.length)) }))} /></Reveal>
          <Reveal className="mt-16 max-w-2xl"><h3 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight">{h.gallery.portTitle}</h3><p className="mt-3 text-sm leading-relaxed text-stone">{h.gallery.portText}</p></Reveal>
          <Reveal className="mt-8"><Gallery variant="mosaic" labels={{ close: d.lightbox.close, prev: d.lightbox.prev, next: d.lightbox.next, counter: d.lightbox.counter, open: d.project.openImage }} images={collections.portraits.map((c, k) => ({ src: c.src, w: c.w, h: c.h, alt: h.gallery.altPort.replace('{n}', String(k + 1)).replace('{total}', String(collections.portraits.length)) }))} /></Reveal>
          <Reveal className="mt-16 flex flex-wrap items-end justify-between gap-4"><div className="max-w-2xl"><h3 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight">{h.gallery.landTitle}</h3><p className="mt-3 text-sm leading-relaxed text-stone">{h.gallery.landText}</p></div><span className="text-[11px] uppercase tracking-[0.2em] text-crimson sm:hidden">{h.gallery.scroll}</span></Reveal>
          <Reveal className="mt-8"><Gallery variant="strip" scrollLabels={{ prev: h.gallery.prev, next: h.gallery.next }} labels={{ close: d.lightbox.close, prev: d.lightbox.prev, next: d.lightbox.next, counter: d.lightbox.counter, open: d.project.openImage }} images={collections.landscape.map((c, k) => ({ src: c.src, w: c.w, h: c.h, alt: h.gallery.altLand.replace('{n}', String(k + 1)).replace('{total}', String(collections.landscape.length)) }))} /></Reveal>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="wrap">
          <Reveal className="flex items-center gap-6"><h2 className="h-cap whitespace-nowrap">{h.areasTitle}</h2><span className="h-px flex-1 bg-bone/15" /></Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AREAS.map((area, i) => {
              const it = d.areas.items.find(x => x.slug === area)!
              return (
                <Reveal key={area} delay={i * 80}>
                  <Link href={href(lang, `/services/${area}`)} className="proj-card group flex h-full min-h-[240px] flex-col justify-between border border-bone/10 p-6 sm:p-7">
                    <div className="flex items-start justify-between"><span className="num-red text-[2.4rem]">0{i + 1}</span>{SERVICE_ONLY.includes(area) && <span className="badge">{d.services.inDevelopment}</span>}</div>
                    <div><h3 className="font-display text-[1.6rem] leading-tight">{it.title}</h3><p className="mt-3 text-sm leading-relaxed text-stone">{it.short}</p><span className="proj-arrow mt-5 inline-block text-[11px] font-medium uppercase tracking-[0.2em] text-sand">{d.areas.explore} →</span></div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-y hair">
        <div className="wrap grid lg:grid-cols-12 [&>*]:py-12 sm:[&>*]:py-16">
          <Reveal className="lg:col-span-4 lg:border-r hair lg:pr-10">
            <h2 className="h-cap">{h.skillsTitle}</h2>
            <p className="eyebrow mt-8">{h.experienceLabel}</p>
            <ul className="mt-4 divide-y divide-bone/10">
              {h.experience.map(e => <li key={e.t} className="flex items-baseline justify-between gap-4 py-3"><span className="text-sm text-bone">{e.t}</span><span className="whitespace-nowrap text-xs text-crimson">{e.s}</span></li>)}
            </ul>
            <p className="eyebrow mt-9">{h.skillsLabel}</p>
            <ul className="mt-4 flex flex-wrap gap-2">{h.skills.map(sk => <li key={sk} className="chip">{sk}</li>)}</ul>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:border-r hair lg:px-10" delay={100}>
            <h2 className="h-cap">{h.processTitle}</h2>
            <ol className="mt-8">
              {d.approach.items.map((it, i) => (
                <li key={it.t} className="step"><span className="step-dot">0{i + 1}</span><h3 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-crimson">{it.t}</h3><p className="mt-2 text-sm leading-relaxed text-stone">{it.d}</p></li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="quote-panel lg:col-span-4 lg:my-0 lg:py-0" delay={200}>
            <div className="flex h-full flex-col justify-between gap-12 p-8 sm:p-10 lg:px-10 lg:py-16">
              <div>
                <span aria-hidden className="font-display text-6xl leading-none text-bone/90">“</span>
                <p className="mt-2 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.08]">{d.hero.headline}</p>
                <p className="mt-5 text-sm leading-relaxed text-bone/80">{d.hero.sub}</p>
                <p className="mt-8 font-display text-3xl italic text-bone/90">{h.quoteSign}</p>
              </div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-bone/80">{d.cta.title}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 className="font-impact text-[clamp(2.4rem,5vw,4.2rem)] uppercase leading-[.95] text-bone">{h.contactTitle}<span className="ml-3 text-crimson">✦</span></h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-sand/85">{h.contactText}</p>
            <Link href={href(lang, '/contact')} className="mt-8 inline-flex min-h-[48px] items-center gap-4 border border-crimson px-6 text-[12px] font-medium uppercase tracking-[0.2em] text-crimson transition-colors hover:bg-crimson hover:text-white">{h.openForm} <span aria-hidden>→</span></Link>
          </Reveal>
          <Reveal className="lg:col-span-4" delay={100}>
            <ul className="divide-y divide-bone/10 border-y border-bone/10">
              <li className="py-4"><p className="eyebrow">{h.contactLocation}</p><p className="mt-1 text-sm text-bone">{d.brand.location}</p></li>
              {site.email && <li className="py-4"><p className="eyebrow">Email</p><a className="mt-1 inline-block text-sm text-bone hover:text-crimson" href={`mailto:${site.email}`}>{site.email}</a></li>}
              {site.phone && <li className="py-4"><p className="eyebrow">Tel</p><a className="mt-1 inline-block text-sm text-bone hover:text-crimson" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></li>}
              {site.instagram && <li className="py-4"><p className="eyebrow">Instagram</p><a className="mt-1 inline-block text-sm text-bone hover:text-crimson" href={site.instagram} rel="noopener noreferrer" target="_blank">Instagram</a></li>}
              <li className="py-4"><p className="eyebrow">{h.contactForm}</p><Link className="mt-1 inline-block text-sm text-bone hover:text-crimson" href={href(lang, '/contact')}>{d.nav.contact} →</Link></li>
            </ul>
          </Reveal>
          {cover && (
            <Reveal className="lg:col-span-4" delay={200}>
              <div className="relative aspect-[4/3] overflow-hidden border border-bone/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-wine/70 via-ink/10 to-transparent" />
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </>
  )
}

/* ---------- portfolio ---------- */
function Portfolio({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  const projects = getProjects()
  return (
    <>
      <PageHero eyebrow={d.portfolio.eyebrow} title={d.portfolio.title} intro={d.portfolio.intro} />
      <section className="section">
        <div className="wrap">
          <Reveal><h2 className="h-lg">{d.portfolio.existingTitle}</h2><p className="mt-4 text-stone">{d.portfolio.existingNote}</p></Reveal>
          {(['real-estate', 'portraits'] as const).map(cat => {
            const list = projects.filter(p => p.category === cat)
            return (
              <div key={cat} id={cat} className="mt-16 scroll-mt-28">
                <div className="flex items-center gap-6"><h3 className="eyebrow whitespace-normal">{d.portfolio.cat[cat]}</h3><span className="rule flex-1" /></div>
                {list.length ? (
                  <div className="mt-10 grid gap-12 md:grid-cols-2 lg:grid-cols-3 md:gap-x-6">{list.map(p => <Reveal key={p.slug}><ProjectCard p={p} lang={lang} d={d} /></Reveal>)}</div>
                ) : <p className="mt-8 text-stone">{d.portfolio.emptyCat}</p>}
              </div>
            )
          })}
        </div>
      </section>
      <section className="section border-t border-bone/10 bg-coal">
        <div className="wrap">
          <Reveal><h2 className="h-lg">{d.portfolio.developTitle}</h2><p className="mt-4 max-w-2xl text-stone">{d.portfolio.developNote}</p></Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {SERVICE_ONLY.map(area => {
              const it = d.services.items.find(i => i.slug === area)!
              return (
                <Reveal key={area}>
                  <Link href={href(lang, `/services/${area}`)} className="hover-zoom group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-anthracite">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={AREA_IMAGE[area].src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      <span className="badge absolute left-3 top-3">{d.portfolio.illustrative}</span>
                    </div>
                    <p className="eyebrow mt-5">{d.services.inDevelopment}</p>
                    <h3 className="h-md mt-2">{it.title}</h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-stone">{it.lead}</p>
                    <span className="mt-4 inline-block text-[11px] uppercase tracking-[0.22em]">{d.portfolio.viewService} →</span>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>
      <CtaBand lang={lang} d={d} />
    </>
  )
}

/* ---------- fiche projet (avant / transformation / après / photo & film) ---------- */
function toG(images: Img[] | undefined, lang: Lang) { return (images || []).map(i => ({ src: i.src, alt: loc(i.alt, lang) || '', w: i.width, h: i.height })) }

function ProjectPage({ lang, slug }: { lang: Lang; slug: string }) {
  const d = getDict(lang); const pj = d.project
  const p = getProject(slug); if (!p) notFound()
  const all = getProjects(); const next = all[(all.findIndex(x => x.slug === slug) + 1) % all.length]
  const labels = { close: d.lightbox.close, prev: d.lightbox.prev, next: d.lightbox.next, counter: d.lightbox.counter, open: pj.openImage }
  const meta = [[pj.location, loc(p.location, lang)], [pj.year, p.year], [pj.scope, p.scope ? (p.scope[lang] ?? p.scope.en).join(' · ') : undefined]].filter(([, v]) => v) as [string, string][]
  const chapter = (n: string, title: string) => (
    <div className="mb-10 flex items-baseline gap-5"><span className="font-display text-5xl text-beige sm:text-6xl">{n}</span><h2 className="h-lg">{title}</h2></div>
  )
  const steps = p.transformation?.steps
  return (
    <>
      <section className="relative flex min-h-[78svh] items-end overflow-hidden pb-14 pt-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.cover} alt={loc(p.coverAlt, lang) || ''} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink" />
        <div className="wrap relative">
          <Link href={href(lang, '/portfolio')} className="inline-flex min-h-[44px] items-center text-[11px] uppercase tracking-[0.22em] text-sand hover:text-bone">← {pj.back}</Link>
          <p className="eyebrow mt-6">{d.portfolio.cat[p.category]}</p>
          <h1 className="h-xl mt-4 max-w-[18ch]">{loc(p.title, lang)}</h1>
          {p.placeholder && <p className="badge mt-6 whitespace-normal">{pj.placeholderNote}</p>}
        </div>
      </section>
      <section className="border-b border-bone/10 py-12">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <dl className="grid gap-6 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">{meta.map(([k, v]) => <div key={k}><dt className="eyebrow">{k}</dt><dd className="mt-2 text-sand">{v}</dd></div>)}</dl>
          <p className="lead lg:col-span-7">{loc(p.intro, lang) || loc(p.summary, lang)}</p>
        </div>
      </section>

      {p.before && (
        <section className="section"><div className="wrap">
          {chapter('01', pj.before)}
          <Reveal><p className="lead mb-10 max-w-2xl">{loc(p.before.text, lang)}</p><Gallery images={toG(p.before.images, lang)} labels={labels} variant="row" /></Reveal>
        </div></section>
      )}
      {p.transformation && (
        <section className="section bg-coal"><div className="wrap">
          {chapter('02', pj.transformation)}
          <Reveal><p className="lead mb-12 max-w-2xl">{loc(p.transformation.text, lang)}</p></Reveal>
          {steps && <ol className="mb-12 grid gap-x-8 gap-y-8 sm:grid-cols-3">{steps.map((s, i) => <Reveal as="li" key={i} delay={i * 100} className="border-t border-bone/20 pt-5"><span className="text-[11px] tracking-[0.24em] text-beige">0{i + 1}</span><h3 className="h-md mt-3">{loc(s.title, lang)}</h3><p className="mt-3 text-sm leading-relaxed text-stone">{loc(s.text, lang)}</p></Reveal>)}</ol>}
          {p.transformation.images && <Gallery images={toG(p.transformation.images, lang)} labels={labels} variant="row" />}
        </div></section>
      )}
      {p.after && (
        <section className="section"><div className="wrap">
          {chapter('03', pj.after)}
          <Reveal><p className="lead mb-10 max-w-2xl">{loc(p.after.text, lang)}</p>
            {p.beforeAfter && <div className="mb-10"><BeforeAfter before={p.beforeAfter.before} after={p.beforeAfter.after} alt={loc(p.beforeAfter.alt, lang) || ''} labels={{ before: pj.beforeLabel, after: pj.afterLabel, drag: pj.drag }} /></div>}
            <Gallery images={toG(p.after.images, lang)} labels={labels} variant="row" /></Reveal>
        </div></section>
      )}
      {p.film && (p.film.video?.url || p.film.images?.length) && (
        <section className="section bg-coal"><div className="wrap">
          {chapter(p.before ? '04' : '01', pj.film)}
          <Reveal>
            {p.film.text && <p className="lead mb-10 max-w-2xl">{loc(p.film.text, lang)}</p>}
            {p.film.video?.url && <div className="mb-10"><VideoBlock url={p.film.video.url} poster={p.film.video.poster} title={loc(p.title, lang) || ''} play={pj.video} /></div>}
            {p.film.images && <Gallery images={toG(p.film.images, lang)} labels={labels} />}
          </Reveal>
        </div></section>
      )}
      {p.gallery && (
        <section className="section"><div className="wrap">
          <Reveal><h2 className="h-lg mb-10">{pj.gallery}</h2>
            {p.film?.video?.url && <div className="mb-10"><VideoBlock url={p.film.video.url} poster={p.film.video.poster} title={loc(p.title, lang) || ''} play={pj.video} /></div>}
            <Gallery images={toG(p.gallery, lang)} labels={labels} /></Reveal>
        </div></section>
      )}

      <section className="section border-t border-bone/10">
        <div className="wrap grid gap-12 lg:grid-cols-2">
          <Reveal><h2 className="h-lg">{pj.enquire}</h2><Link href={href(lang, '/contact')} className="btn btn-solid mt-8">{pj.enquireBtn}</Link></Reveal>
          {next && next.slug !== slug && <Reveal delay={120}><p className="eyebrow mb-4">{pj.next}</p><ProjectCard p={next} lang={lang} d={d} /></Reveal>}
        </div>
      </section>
    </>
  )
}

/* ---------- services ---------- */
function Services({ lang }: { lang: Lang }) {
  const d = getDict(lang)
  return (
    <>
      <PageHero eyebrow={d.services.eyebrow} title={d.services.title} intro={d.services.intro} />
      {d.services.items.map((it, i) => <ServiceBlock key={it.slug} lang={lang} d={d} area={it.slug as Area} i={i} />)}
      <CtaBand lang={lang} d={d} />
    </>
  )
}

function ServiceBlock({ lang, d, area, i, solo }: { lang: Lang; d: ReturnType<typeof getDict>; area: Area; i: number; solo?: boolean }) {
  const it = d.services.items.find(x => x.slug === area)!
  const dev = SERVICE_ONLY.includes(area); const im = AREA_IMAGE[area]
  return (
    <section id={area} className={`section scroll-mt-20 border-b border-bone/10 ${i % 2 ? 'bg-coal' : ''}`}>
      <div className="wrap grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className={`lg:col-span-6 ${i % 2 ? 'lg:order-2' : ''}`}>
          <div className="relative overflow-hidden bg-anthracite" style={{ aspectRatio: `${im.w} / ${im.h}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.src} alt="" width={im.w} height={im.h} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            {dev && <span className="badge absolute left-3 top-3">{d.portfolio.illustrative}</span>}
          </div>
          {dev && <p className="mt-3 text-xs text-stone">{d.services.illustrativeNote}</p>}
        </Reveal>
        <Reveal className={`lg:col-span-6 ${i % 2 ? 'lg:order-1' : ''}`} delay={100}>
          <p className="eyebrow">{it.kicker}</p>
          {solo ? <h1 className="h-lg mt-4">{it.title}</h1> : <h2 className="h-lg mt-4">{it.title}</h2>}
          <p className="lead mt-6">{it.lead}</p>
          <p className="mt-5 leading-relaxed text-stone">{it.desc}</p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div><h3 className="eyebrow mb-4">{d.services.benefits}</h3><ul className="space-y-3 text-sm leading-relaxed text-sand">{it.benefits.map(b => <li key={b} className="border-t border-bone/15 pt-3">{b}</li>)}</ul></div>
            <div><h3 className="eyebrow mb-4">{d.services.deliverables}</h3><ul className="space-y-3 text-sm leading-relaxed text-sand">{it.deliverables.map(b => <li key={b} className="border-t border-bone/15 pt-3">{b}</li>)}</ul></div>
          </div>
          <p className="mt-10 text-[11px] uppercase tracking-[0.22em] text-beige">{d.services.noPrice}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={href(lang, '/contact')} className="btn btn-solid">{d.services.cta}</Link>
            {!solo && (area === 'real-estate' || area === 'portraits') && <Link href={href(lang, `/portfolio#${area}`)} className="btn">{d.nav.portfolio}</Link>}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ServiceDetail({ lang, area }: { lang: Lang; area: string }) {
  const d = getDict(lang)
  if (!(AREAS as readonly string[]).includes(area)) notFound()
  return (
    <>
      <div className="h-24" />
      <ServiceBlock lang={lang} d={d} area={area as Area} i={0} solo />
      <section className="section">
        <div className="wrap"><Link href={href(lang, '/services')} className="btn">{d.services.allServices}</Link></div>
      </section>
    </>
  )
}

/* ---------- à propos ---------- */
function About({ lang }: { lang: Lang }) {
  const d = getDict(lang); const a = d.about
  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(90%_70%_at_50%_30%,#7d0a12_0%,#2a0306_70%,#080606_100%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/site/anthony-cutout.webp" alt={a.portraitAlt} width={1100} height={1100} loading="lazy" className="absolute bottom-0 left-1/2 w-[135%] max-w-none -translate-x-1/2" />
            </div>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={100}>
            <p className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-snug">{a.lead}</p>
            <div className="mt-10 space-y-6 text-lg leading-relaxed text-sand/90"><p>{a.p1}</p><p>{a.p2}</p><p>{a.p3}</p></div>
            <Link href={href(lang, '/contact')} className="btn btn-solid mt-12">{a.cta}</Link>
          </Reveal>
        </div>
      </section>
      <section className="section border-t border-bone/10 bg-coal">
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <Reveal><h2 className="eyebrow mb-6">{a.factsTitle}</h2>
            <dl>{a.facts.map(f => <div key={f.k} className="grid gap-1 border-t border-bone/15 py-4 sm:grid-cols-3"><dt className="text-[11px] uppercase tracking-[0.2em] text-stone">{f.k}</dt><dd className="sm:col-span-2">{f.v}</dd></div>)}</dl></Reveal>
          <Reveal delay={100}><h2 className="eyebrow mb-6">{a.skillsTitle}</h2>
            <ul>{a.skills.map(s => <li key={s} className="border-t border-bone/15 py-4 font-display text-2xl">{s}</li>)}</ul></Reveal>
        </div>
      </section>
    </>
  )
}

/* ---------- contact ---------- */
function Contact({ lang }: { lang: Lang }) {
  const d = getDict(lang); const c = d.contact
  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} intro={c.intro} />
      <section className="section">
        <div className="wrap grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7"><ContactForm c={c} endpoint={site.formEndpoint} lang={lang} /></Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={100}>
            <p className="eyebrow">{d.brand.tagline}</p>
            <p className="mt-4 text-sand">{c.based}</p>
            <ul className="mt-8 space-y-2 text-sand">
              {site.email && <li><span className="text-stone">{c.direct}</span><br /><a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a></li>}
              {site.phone && <li><a className="inline-flex min-h-[44px] items-center" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></li>}
              {site.instagram && <li><a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  )
}
