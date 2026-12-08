import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets, goToChapter } from '../lib/chapters'
import { seq, type SeqKey } from '../lib/seq'
import type { Tier } from '../lib/tier'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Titre découpé en lignes, chacune révélée derrière son propre masque. */
export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      <span className="sr-only">{lines.join(' ')}</span>
      <span aria-hidden="true">
        {lines.map((l, i) => (
          <span key={i} className="line" style={{ '--i': i } as CSSProperties}>
            <span className="line-inner">{l}</span>
          </span>
        ))}
      </span>
    </>
  )
}

export function ChapterMark({ num, name }: { num: string; name: string }) {
  return (
    <p className="chapter-mark">
      <span className="chapter-num">{num}</span>
      <span className="chapter-name">{name}</span>
    </p>
  )
}

type Props = { tier: Tier; reduced: boolean }

// Sans carte graphique (niveau static), la toile 3D n'existe pas : on montre à la place des
// images fixes rendues depuis cette même scène (scripts/render-stills.mjs). Elles ne sont
// demandées au serveur que dans ce cas.
const STILLS = `${import.meta.env.BASE_URL}stills/`

// Séquence d'ouverture en trois chapitres. Les panneaux défilent normalement (leur couleur de
// fond passe derrière la pizza 3D fixe) ; le texte de chaque panneau reste épinglé pendant que
// le panneau défile. Les ScrollTrigger écrivent l'avancement de chaque phase dans `seq`.
export function Sequence({ tier, reduced }: Props) {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const [p1, p2, p3] = [q('.p1')[0], q('.p2')[0], q('.p3')[0]]
      if (!p1 || !p2 || !p3) return
      const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY

      const bind = (key: SeqKey, trigger: Element, start: string, end: string) =>
        ScrollTrigger.create({
          trigger, start, end,
          onUpdate: (st) => { seq[key] = st.progress },
          onRefresh: (st) => { seq[key] = st.progress },
        })
      bind('toCenter', p2, 'top bottom', 'top top')
      bind('explode', p2, 'top 40%', 'top -60%')
      bind('labels', p2, 'top -45%', 'top -115%')
      bind('labelsOut', p2, 'top -148%', 'top -170%')
      bind('vortex', p2, 'top -158%', 'top -262%')
      bind('land', p3, 'top 42%', 'top -28%')
      bind('exit', p3, 'bottom bottom', 'bottom top')

      const staticPage = tier === 'static'
      chapterTargets[CH.fuoco] = () => 0
      chapterTargets[CH.tavola] = () => (staticPage ? '#tavola' : top(p2) + window.innerHeight * 1.25)
      chapterTargets[CH.capolavoro] = () => (staticPage ? '#capolavoro' : top(p3) + window.innerHeight * 0.32)
      chapterTargets[CH.tavolo] = () => '#foglalas'

      // Textes liés au défilement (dans les deux sens). Sans 3D ou avec le mouvement réduit,
      // les textes restent simplement affichés.
      if (staticPage || reduced) return

      gsap.to(q('.ch1-copy'), {
        autoAlpha: 0, y: -70, ease: 'none',
        scrollTrigger: { trigger: p2, start: 'top 88%', end: 'top 38%', scrub: true },
      })

      const head2 = gsap.timeline({ scrollTrigger: { trigger: p2, start: 'top 60%', end: 'top -168%', scrub: true } })
      head2
        .from(q('.p2 .chapter-mark'), { autoAlpha: 0, duration: 0.08, ease: 'none' }, 0)
        .from(q('.ch2-title .line-inner'), { yPercent: 108, duration: 0.14, stagger: 0.05, ease: 'none' }, 0)
        // Le titre laisse la place aux étiquettes (qui commencent à « top -45% » ≈ 0,46 ici).
        .to(q('.ch2-head'), { autoAlpha: 0, y: -40, duration: 0.08, ease: 'none' }, 0.38)
        .set({}, {}, 1) // durée totale = 1 : les positions ci-dessus sont des fractions du défilement

      const foot2 = gsap.timeline({ scrollTrigger: { trigger: p2, start: 'top -50%', end: 'top -170%', scrub: true } })
      foot2
        .fromTo(q('.ch2-foot'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' })
        .to(q('.ch2-foot'), { autoAlpha: 1, duration: 0.55 })
        .to(q('.ch2-foot'), { autoAlpha: 0, duration: 0.2, ease: 'none' })

      const t3 = gsap.timeline({ scrollTrigger: { trigger: p3, start: 'top 55%', end: 'top -22%', scrub: true } })
      t3
        .from(q('.p3 .chapter-mark'), { autoAlpha: 0, duration: 0.3, ease: 'none' }, 0)
        .from(q('.ch3-title .line-inner'), { yPercent: 108, duration: 0.55, stagger: 0.15, ease: 'none' }, 0)
        .from(q('.ch3-lead, .ch3-cta'), { autoAlpha: 0, y: 24, duration: 0.4, stagger: 0.1, ease: 'none' }, 0.5)
    },
    { scope: root, dependencies: [lang, tier, reduced], revertOnUpdate: true },
  )

  const legend = [...t.ingredients].reverse()

  return (
    <section id="sequence" className="sequence" ref={root}>
      <div className="panel p1" id="fuoco" data-chapter={CH.fuoco} data-nav="light">
        <div className="panel-pin">
          <div className="ch1-copy">
            <ChapterMark num={t.ch1.num} name={t.ch1.name} />
            <h1 className="display ch1-title"><Lines lines={t.ch1.title} /></h1>
            <p className="lead ch1-lead">{t.ch1.lead}</p>
            <a className="btn btn-primary ch1-cta" href="#tavola" onClick={(e) => { e.preventDefault(); goToChapter(CH.tavola) }}>
              {t.ch1.cta}
            </a>
          </div>
          {tier === 'static' && (
            <img className="still still-hero" src={`${STILLS}pizza-hero.webp`} width={1400} height={807} alt={t.stills.hero} fetchPriority="high" decoding="async" />
          )}
        </div>
      </div>

      <div className="panel p2" id="tavola" data-chapter={CH.tavola} data-nav="dark">
        <div className="panel-pin">
          <div className="plate-frame" aria-hidden="true" />
          <header className="ch2-head">
            <ChapterMark num={t.ch2.num} name={t.ch2.name} />
            <h2 className="h2 ch2-title"><Lines lines={t.ch2.title} /></h2>
          </header>
          {tier === 'static' && (
            <img className="still still-anatomy" src={`${STILLS}pizza-anatomia.webp`} width={970} height={1033} alt={t.stills.anatomy} loading="lazy" decoding="async" />
          )}
          <div className="ch2-foot">
            <p className="plate-caption">{t.ch2.plate}</p>
            <div className="legend">
              <p className="legend-title" id="legend-title">{t.ch2.legend}</p>
              <ol aria-labelledby="legend-title">
                {legend.map((ing, k) => (
                  <li key={ing.key}>
                    <span className="legend-num">{k + 1}</span>
                    <span className="legend-name">{ing.name}</span>
                    <span className="legend-note">{ing.note}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <div className="panel p3" id="capolavoro" data-chapter={CH.capolavoro} data-nav="light">
        <div className="panel-pin">
          <div className="ch3-head">
            <ChapterMark num={t.ch3.num} name={t.ch3.name} />
            <h2 className="display ch3-title"><Lines lines={t.ch3.title} /></h2>
          </div>
          {tier === 'static' && (
            <img className="still still-peel" src={`${STILLS}pizza-pala.webp`} width={1263} height={1400} alt={t.stills.peel} loading="lazy" decoding="async" />
          )}
          <div className="ch3-foot">
            <p className="lead ch3-lead">{t.ch3.lead}</p>
            <a className="btn btn-light ch3-cta" href="#foglalas" onClick={(e) => { e.preventDefault(); goToChapter(CH.tavolo) }}>
              {t.ch3.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
