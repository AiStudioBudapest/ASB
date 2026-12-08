import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets } from '../lib/chapters'
import { PASTA_COUNT, pastaSeq } from '../lib/seq'
import type { Tier } from '../lib/tier'
import { ChapterMark, Lines } from './Sequence'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Chapitre « La pasta » : 4 pâtes fraîches. La section est épinglée et le défilement vertical
// fait glisser les 4 diapositives à l'horizontale ; les pâtes 3D (dessinées dans la toile fixe)
// suivent exactement le même mouvement. Sans carte graphique : images fixes, l'une sous l'autre.

const STILLS = `${import.meta.env.BASE_URL}stills/`
// Images du niveau static (rendues depuis la scène par scripts/render-stills.mjs) : [l, h].
const STILL_SIZES: Record<string, [number, number]> = {
  tagliatelle: [811, 572],
  ravioli: [1024, 725],
  orecchiette: [884, 726],
  rigatoni: [942, 771],
}

type Props = { tier: Tier; reduced: boolean }

export function Pasta({ tier, reduced }: Props) {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      chapterTargets[CH.pasta] = () => '#pasta'
      if (tier === 'static') return
      const N = PASTA_COUNT - 1
      const ticks = Array.from(el.querySelectorAll<HTMLElement>('.pasta-ticks li'))
      let current = -1
      const setTrack = (p: number) => {
        pastaSeq.p = p
        const q = reduced ? Math.round(p * N) / N : p
        track.current!.style.transform = `translate3d(${(-q * N * 100).toFixed(3)}vw, 0, 0)`
        const c = Math.round(q * N)
        if (c !== current) {
          current = c
          ticks.forEach((li, i) => li.toggleAttribute('data-current', i === c))
        }
      }
      ScrollTrigger.create({
        trigger: el, start: 'top top', end: 'bottom bottom',
        onUpdate: (st) => setTrack(st.progress), onRefresh: (st) => setTrack(st.progress),
      })
      ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: 'top top',
        onUpdate: (st) => { pastaSeq.enter = st.progress }, onRefresh: (st) => { pastaSeq.enter = st.progress },
      })
      ScrollTrigger.create({
        trigger: el, start: 'bottom bottom', end: 'bottom top',
        onUpdate: (st) => { pastaSeq.leave = st.progress }, onRefresh: (st) => { pastaSeq.leave = st.progress },
      })
    },
    { scope: root, dependencies: [lang, tier, reduced], revertOnUpdate: true },
  )

  return (
    <section
      id="pasta"
      className="pasta"
      ref={root}
      data-chapter={CH.pasta}
      data-nav="light"
      aria-labelledby="pasta-title"
      style={{ '--pasta-n': PASTA_COUNT } as CSSProperties}
    >
      <div className="pasta-pin">
        <header className="pasta-head">
          <ChapterMark num={t.pasta.num} name={t.pasta.name} />
          <h2 className="h2 pasta-title" id="pasta-title"><Lines lines={t.pasta.title} /></h2>
          <p className="pasta-lead">{t.pasta.lead}</p>
        </header>
        <div className="pasta-track" ref={track}>
          {t.pasta.items.map((it, i) => (
            <article className="pasta-slide" key={it.key} aria-labelledby={`pasta-${it.key}`}>
              {tier === 'static' && (
                <img
                  className="still pasta-still"
                  src={`${STILLS}pasta-${it.key}.webp`}
                  width={STILL_SIZES[it.key][0]}
                  height={STILL_SIZES[it.key][1]}
                  alt={it.alt}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className="pasta-copy">
                <p className="pasta-index">{i + 1} / {PASTA_COUNT}</p>
                <h3 className="pasta-name" id={`pasta-${it.key}`}>{it.name}</h3>
                <p className="pasta-region">{it.region}</p>
                <p className="pasta-desc">{it.desc}</p>
                <p className="pasta-dish"><span>{t.pasta.onMenu}</span> {it.dish}</p>
              </div>
            </article>
          ))}
        </div>
        <ol className="pasta-ticks" aria-hidden="true">
          {t.pasta.items.map((it, i) => <li key={it.key} data-current={i === 0 ? '' : undefined} />)}
        </ol>
      </div>
    </section>
  )
}
