import Link from 'next/link'
import { href, loc, type Lang, type Dict } from '@/lib/i18n'
import { UNIVERSES, pic, type Universe } from '@/lib/content'
import copy from '@/content/copy.json'
import Photo from './Photo'
import VideoBlock from './VideoBlock'
import Reveal from './Reveal'
import { videos } from '@/lib/content'

export const ROMAN: Record<Universe, string> = { interiors: 'I', portraits: 'II', landscapes: 'III', 'art-of-nude': 'IV' }
/** Image d'ouverture de chaque salle (aucune pour le nu tant qu'aucune photo n'est fournie). */
export const COVER: Record<Universe, { id: string; position: string } | null> = {
  interiors: { id: 'app-img-2215', position: '60% 50%' },
  portraits: { id: 'port-portrait-10', position: '50% 30%' },
  landscapes: { id: 'land-img-3023', position: '45% 50%' },
  'art-of-nude': null,
}

/** Les quatre salles : quatre hautes portes côte à côte (empilées sur téléphone). */
export function Rooms({ lang, only, level = 'h3', detail }: { lang: Lang; only?: Universe[]; level?: 'h2' | 'h3'; detail?: boolean }) {
  const H = level
  return (
    <ul className={`doors ${detail ? 'doors-index' : ''}`}>
      {(only || [...UNIVERSES]).map(u => {
        const r = copy.rooms[u]; const c = COVER[u]
        return (
          <li key={u} className="door">
            <Link href={href(lang, `/portfolio/${u}`)} className="door-link">
              {c ? <Photo p={{ ...pic(c.id, lang), alt: '' }} sizes="(min-width: 1024px) 40vw, 100vw" position={c.position} className="door-img" /> : <span aria-hidden className="door-dark" />}
              <span className="door-veil" aria-hidden />
              <span className="door-text">
                <span aria-hidden className="d-sm block text-light">{ROMAN[u]}</span>
                <H className="d-md mt-3">{loc(r.name, lang)}</H>
                <span className="mt-2 block text-sm text-bone/85">{loc(r.sub, lang)}</span>
                {detail && <span className="mt-3 block max-w-[34ch] text-[13px] leading-relaxed text-bone/75">{loc(r.text, lang)}</span>}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function Films({ lang, play, limit }: { lang: Lang; play: string; limit?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-3">
      {videos.slice(0, limit).map((v, i) => (
        <figure key={v.url} className={i === 0 ? 'lg:col-span-3' : ''}>
          <VideoBlock url={v.url} poster={v.poster} title={loc(v.title, lang) || ''} play={play} />
          <figcaption className="cartel">{loc(v.title, lang)}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function Invite({ lang, d }: { lang: Lang; d: Dict }) {
  return (
    <section className="section border-t rule">
      <div className="wrap">
        <Reveal>
          <h2 className="d-lg max-w-[14ch]">{d.cta.title}</h2>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <p className="lead max-w-xl">{d.cta.text}</p>
            <Link href={href(lang, '/contact')} className="btn btn-solid">{d.cta.button}</Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
