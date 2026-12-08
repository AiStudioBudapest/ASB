import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets } from '../lib/chapters'
import { ChapterMark, Lines } from './Sequence'
import { DoveMap } from './DoveMap'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Chapitre « Dove siamo » (contact, sur papier) : adresse, horaires, accès, et un plan gravé
// du quartier de l'Opéra (DoveMap). Au défilement, le plan se grave comme les arches de
// l'histoire : les îlots apparaissent, les rues se dessinent, puis la ruelle et l'enseigne
// s'allument. L'adresse est fictive et le texte le dit : pas de lien vers un itinéraire.

export function Dove({ reduced }: { reduced: boolean }) {
  const { t, lang } = useLang()
  const d = t.dove
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      chapterTargets[CH.dove] = () => '#dove'
      if (reduced) return
      const q = gsap.utils.selector(root)
      const map = q('.dove-map')[0]
      if (!map) return
      // Fin : dès que tout le plan est à l'écran, et au plus tard en bas de page (sur un écran
      // très haut, « top 24% » ne serait jamais atteint et l'enseigne ne s'allumerait pas).
      gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 84%', end: 'clamp(bottom 82%)', scrub: 0.6 } })
        .fromTo(q('.map-ground'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.3 }, 0)
        .fromTo(q('.map-casings .map-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.4, stagger: 0.07 }, 0.08)
        .fromTo(q('.map-square'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.2, stagger: 0.05 }, 0.42)
        .fromTo(q('.map-opera, .map-metro, .map-labels text'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.16, stagger: 0.025 }, 0.5)
        .fromTo(q('.map-alley .map-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.14 }, 0.7)
        .fromTo(q('.map-alley-end'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.02 }, 0.84)
        .fromTo(q('.map-arch'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'power2.out', duration: 0.16 }, 0.82)
        .fromTo(q('.map-glow'), { opacity: 0, attr: { r: 16 } }, { opacity: 1, attr: { r: 48 }, ease: 'power2.out', duration: 0.16 }, 0.9)
        .fromTo(q('.map-fire, .map-name'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.1 }, 0.94)
        .fromTo(q('.map-cartouche, .map-compass-m'), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.14 }, 0.86)
    },
    { scope: root, dependencies: [lang, reduced], revertOnUpdate: true },
  )

  return (
    <section id="dove" className="dove" data-chapter={CH.dove} data-nav="dark" data-nav-solid="" aria-labelledby="dove-title" ref={root}>
      <header className="dove-head">
        <ChapterMark num={d.num} name={d.name} />
        <h2 id="dove-title" className="display dove-title">
          <Lines lines={d.title} />
        </h2>
      </header>
      <p className="dove-lead">{d.lead}</p>

      <figure className="dove-map">
        <DoveMap m={d.map} />
      </figure>

      <div className="dove-info">
        <dl className="dove-facts">
          <div>
            <dt>{d.addressTitle}</dt>
            <dd>{d.address}</dd>
          </div>
          <div>
            <dt>{d.hoursTitle}</dt>
            {d.hours.map((h) => <dd key={h}>{h}</dd>)}
          </div>
          <div className="dove-transit">
            <dt>{d.transitTitle}</dt>
            {d.transit.map((h) => <dd key={h}>{h}</dd>)}
          </div>
        </dl>
        <p className="dove-note">{d.note}</p>
      </div>
    </section>
  )
}
