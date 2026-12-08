import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { anchorBus, labelAnchors, labelFrame } from '../lib/seq'
import { clamp01 } from '../three/noise'

// Étiquettes de la vue éclatée (chapitre II), dessinées en HTML/SVG au-dessus de la toile 3D.
// Ordinateur : nom en italique + note, soulignés, reliés à l'ingrédient par un trait oblique
// qui se dessine avant le texte, en cascade du haut vers le bas.
// Téléphone : pastilles numérotées sur l'ingrédient, légende sous la pizza (dans la page).
// Positions fournies à chaque image par la scène 3D (anchorBus) : aucune boucle séparée.
// Décoratif pour les lecteurs d'écran : la légende <ol> du chapitre II porte le même contenu.

const NARROW_QUERY =
  '(max-width: 759px), (orientation: portrait) and (max-width: 1023px), (orientation: landscape) and (max-height: 519px)'

export function LabelsOverlay() {
  const { t, lang } = useLang()
  const items = t.ingredients
  const paths = useRef<(SVGPathElement | null)[]>([])
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const markers = useRef<(HTMLSpanElement | null)[]>([])
  const widths = useRef<number[]>(Array(7).fill(180))
  const hidden = useRef(false)
  const narrow = useRef(false)

  // Largeur de chaque étiquette (nom ou note, la plus longue), remesurée à chaque langue,
  // une fois les polices chargées et au redimensionnement.
  useLayoutEffect(() => {
    const measure = () => {
      labels.current.forEach((el, i) => {
        if (!el) return
        const name = el.querySelector<HTMLElement>('.label-name')
        const note = el.querySelector<HTMLElement>('.label-note')
        const w = Math.ceil(Math.max(name?.offsetWidth ?? 0, note?.offsetWidth ?? 0)) + 2
        widths.current[i] = w
        el.style.width = `${w}px`
      })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [lang])

  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY)
    const setMode = () => {
      narrow.current = mq.matches
      hidden.current = false
      hideAll()
    }
    const hideAll = () => {
      for (let i = 0; i < 7; i++) {
        paths.current[i]?.style.setProperty('opacity', '0')
        dots.current[i]?.style.setProperty('opacity', '0')
        labels.current[i]?.style.setProperty('opacity', '0')
        markers.current[i]?.style.setProperty('opacity', '0')
      }
    }
    setMode()
    mq.addEventListener('change', setMode)

    anchorBus.listener = () => {
      const L = labelFrame.labels
      const vis = 1 - clamp01(labelFrame.out)
      if (L <= 0.002 || vis <= 0.002) {
        if (!hidden.current) { hideAll(); hidden.current = true }
        return
      }
      hidden.current = false
      for (let i = 0; i < 7; i++) {
        const a = labelAnchors[i]
        const order = 6 - i // 0 = sel (en haut) : les étiquettes arrivent du haut vers le bas
        const p = clamp01((L - order * 0.08) / 0.44)
        const line = clamp01(p / 0.55)
        const text = clamp01((p - 0.35) / 0.65)
        const path = paths.current[i], dot = dots.current[i], label = labels.current[i], marker = markers.current[i]
        if (!path || !dot || !label || !marker) continue

        if (narrow.current) {
          marker.style.opacity = String(text * vis)
          marker.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.6 + 0.4 * text).toFixed(3)})`
          continue
        }

        const side = a.side
        const w = widths.current[i]
        const x1 = side > 0 ? labelFrame.colR : labelFrame.colL
        const ly = a.y - 30
        const x2 = x1 + side * w
        const len = Math.hypot(x1 - a.x, ly - a.y) + w
        path.setAttribute('d', `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${x1.toFixed(1)} ${ly.toFixed(1)}L${x2.toFixed(1)} ${ly.toFixed(1)}`)
        path.style.strokeDasharray = `${len.toFixed(1)}`
        path.style.strokeDashoffset = `${(len * (1 - line)).toFixed(1)}`
        path.style.opacity = String(vis)
        dot.setAttribute('cx', a.x.toFixed(1))
        dot.setAttribute('cy', a.y.toFixed(1))
        dot.style.opacity = String(Math.min(1, line * 3) * vis)
        const lx = side > 0 ? x1 : x1 - w
        label.style.opacity = String(text * vis)
        label.style.transform = `translate3d(${lx.toFixed(1)}px, ${(ly + (1 - text) * 6).toFixed(1)}px, 0)`
      }
    }
    return () => {
      anchorBus.listener = null
      mq.removeEventListener('change', setMode)
    }
  }, [])

  return (
    <div className="labels" aria-hidden="true">
      <svg className="labels-svg">
        {items.map((ing, i) => (
          <g key={ing.key}>
            <path ref={(el) => { paths.current[i] = el }} className="label-line" />
            <circle ref={(el) => { dots.current[i] = el }} className="label-dot" r={2.6} />
          </g>
        ))}
      </svg>
      {items.map((ing, i) => (
        <div
          key={ing.key}
          ref={(el) => { labels.current[i] = el }}
          className={`label ${i % 2 === 0 ? 'is-right' : 'is-left'}`}
        >
          <span className="label-name">{ing.name}</span>
          <span className="label-note">{ing.note}</span>
        </div>
      ))}
      {items.map((ing, i) => (
        <span key={ing.key} ref={(el) => { markers.current[i] = el }} className="marker">
          {7 - i}
        </span>
      ))}
    </div>
  )
}
