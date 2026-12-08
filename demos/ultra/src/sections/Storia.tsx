import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets } from '../lib/chapters'
import type { Tier } from '../lib/tier'
import { ChapterMark, Lines } from './Sequence'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Chapitre « La storia » : un triptyque d'arches (la bouche du four, les retables italiens).
// Les trois images sont rendues depuis des scènes 3D écrites en code (src/still/, outil
// scripts/render-studio.mjs). Au défilement, le contour de chaque arche se dessine sur le
// papier, puis l'image monte dans l'arche : c'est le seul effet de cette section.

const IMG = `${import.meta.env.BASE_URL}storia/`
// Contour de l'arche dans un repère 100 × 140 (proportion des images, 5:7).
const ARCH_D = 'M0.5 140V50A49.5 49.5 0 0 1 99.5 50V140'
const SIZES: Record<string, string> = {
  brace: '(min-width: 700px) 34vw, min(100vw, 460px)',
  farina: '(min-width: 700px) 26vw, min(84vw, 380px)',
  tempo: '(min-width: 700px) 26vw, min(84vw, 380px)',
}

type Props = { tier: Tier; reduced: boolean }

export function Storia({ tier, reduced }: Props) {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      chapterTargets[CH.storia] = () => '#storia'
      if (reduced) return
      const arcs = gsap.utils.toArray<HTMLElement>('.arco', root.current)
      arcs.forEach((arc, i) => {
        const frame = arc.querySelector('.arco-frame')
        const win = arc.querySelector('.arco-window')
        const img = arc.querySelector('img')
        const line = arc.querySelector('.arco-line path')
        if (!frame || !win || !img || !line) return
        // Le panneau central (le feu) ouvre la marche, les deux autres suivent.
        const lag = i * 7
        gsap.timeline({
          scrollTrigger: { trigger: frame, start: `top ${92 - lag}%`, end: `top ${38 - lag}%`, scrub: 0.6 },
        })
          .fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.45 }, 0)
          .fromTo(win, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', duration: 0.65 }, 0.3)
          .fromTo(img, { scale: 1.16 }, { scale: 1, ease: 'power2.out', duration: 0.65 }, 0.3)
      })
    },
    { scope: root, dependencies: [lang, tier, reduced], revertOnUpdate: true },
  )

  const s = t.storia
  return (
    <section id="storia" className="storia" data-chapter={CH.storia} data-nav="dark" data-nav-solid="" aria-labelledby="storia-title" ref={root}>
      <header className="storia-head">
        <ChapterMark num={s.num} name={s.name} />
        <h2 id="storia-title" className="storia-title display">
          <Lines lines={s.title} />
        </h2>
        <p className="storia-lead">{s.lead}</p>
      </header>

      <div className="trittico">
        {s.panels.map((p) => (
          <figure key={p.key} className={`arco arco-${p.key}`}>
            <div className="arco-frame">
              <div className="arco-window">
                <img
                  src={`${IMG}${p.key}.webp`}
                  srcSet={`${IMG}${p.key}-600.webp 600w, ${IMG}${p.key}.webp 1000w`}
                  sizes={SIZES[p.key]}
                  width={1000}
                  height={1400}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <svg className="arco-line" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d={ARCH_D} pathLength={1} />
              </svg>
            </div>
            <figcaption className="arco-caption">
              <h3 className="arco-word">{p.word}</h3>
              <p>{p.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="chef">
        <h3 className="chef-label">{s.chefLabel}</h3>
        <figure className="chef-figure">
          <blockquote className="chef-quote">
            <p><Lines lines={s.quote} /></p>
          </blockquote>
          <figcaption className="chef-who">
            <span className="chef-name">{s.chefName}</span>
            <span className="chef-role">{s.chefRole}</span>
          </figcaption>
        </figure>
        <p className="chef-bio">{s.bio}</p>
      </div>
    </section>
  )
}
