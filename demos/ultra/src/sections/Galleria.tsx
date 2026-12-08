import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../i18n/LangContext'
import { CH, chapterTargets } from '../lib/chapters'
import { ChapterMark, Lines } from './Sequence'

// Chapitre « Natura morta » : cinq natures mortes accrochées sur un mur sombre, comme dans un
// musée. Les images sont rendues depuis des scènes 3D écrites en code (src/still/galleria.ts,
// outil scripts/render-studio.mjs). Le mur se fait glisser à la souris avec de l'inertie
// (défilement natif au doigt, au pavé tactile et au clavier) ; à la souris, une lumière chaude
// suit le pointeur et laisse le reste du mur dans la pénombre.

const IMG = `${import.meta.env.BASE_URL}galleria/`
type Shape = 'land' | 'port'
const FORMAT: Record<Shape, { w: number; h: number; small: number; sizes: string }> = {
  land: { w: 1400, h: 1000, small: 700, sizes: '(max-width: 760px) 84vw, 66vh' },
  port: { w: 1000, h: 1250, small: 600, sizes: '(max-width: 760px) 64vw, 47vh' },
}
const ORDER: { key: string; shape: Shape }[] = [
  { key: 'pomodori', shape: 'land' },
  { key: 'vino', shape: 'port' },
  { key: 'limoni', shape: 'land' },
  { key: 'olio', shape: 'port' },
  { key: 'formaggio', shape: 'land' },
]

export function Galleria({ reduced }: { reduced: boolean }) {
  const { t } = useLang()
  const g = t.galleria
  const track = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const lume = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  useEffect(() => {
    chapterTargets[CH.galleria] = () => '#galleria'
  }, [])

  // Avancement du mur (barre fine) et boutons désactivés aux deux bouts.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = el.scrollWidth - el.clientWidth
      const p = max > 0 ? el.scrollLeft / max : 0
      if (bar.current) bar.current.style.transform = `scaleX(${0.08 + p * 0.92})`
      const start = el.scrollLeft < 4, end = el.scrollLeft > max - 4
      setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Glisser à la souris, avec inertie au lâcher. Le doigt et le pavé tactile gardent le
  // défilement natif du navigateur.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let down = false, moved = false, id = -1
    let startX = 0, startLeft = 0, lastX = 0, lastT = 0, v = 0, raf = 0
    const stopGlide = () => { cancelAnimationFrame(raf); raf = 0 }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      down = true
      moved = false
      id = e.pointerId
      startX = lastX = e.clientX
      startLeft = el.scrollLeft
      lastT = performance.now()
      v = 0
      stopGlide()
    }
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return
      const dx = e.clientX - startX
      if (!moved) {
        if (Math.abs(dx) < 5) return
        moved = true
        el.setPointerCapture(id)
        el.classList.add('is-dragging')
      }
      el.scrollLeft = startLeft - dx
      const now = performance.now()
      const dt = Math.max(8, now - lastT)
      v = v * 0.6 + ((lastX - e.clientX) / dt) * 16 * 0.4
      lastX = e.clientX
      lastT = now
    }
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return
      down = false
      if (!moved) return
      el.classList.remove('is-dragging')
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
      // Pas d'élan si la souris s'est arrêtée avant d'être lâchée.
      if (reduced || performance.now() - lastT > 90) return
      const glide = () => {
        v *= 0.95
        el.scrollLeft += v
        raf = Math.abs(v) > 0.4 ? requestAnimationFrame(glide) : 0
      }
      raf = requestAnimationFrame(glide)
    }
    // Un glisser ne doit pas valoir un clic.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', stopGlide, { passive: true })
    el.addEventListener('click', onClick, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', stopGlide)
      el.removeEventListener('click', onClick, true)
      stopGlide()
    }
  }, [reduced])

  // La lumière suit la souris sur le mur (souris uniquement, jamais en mouvement réduit).
  useEffect(() => {
    const w = wall.current, l = lume.current
    if (!w || !l || reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0, cx = 0, cy = 0, inside = false
    const apply = () => {
      raf = 0
      const r = w.getBoundingClientRect()
      l.style.setProperty('--lx', `${cx - r.left}px`)
      l.style.setProperty('--ly', `${cy - r.top}px`)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cx = e.clientX
      cy = e.clientY
      if (!inside) { inside = true; l.classList.add('on') }
      queue()
    }
    const onLeave = () => { inside = false; l.classList.remove('on') }
    const onScroll = () => { if (inside) queue() }
    w.addEventListener('pointermove', onMove)
    w.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      w.removeEventListener('pointermove', onMove)
      w.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      l.classList.remove('on')
    }
  }, [reduced])

  // Boutons : amener le tableau suivant (ou précédent) au centre.
  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const stops = [...el.querySelectorAll<HTMLElement>('.opera')].map((it) =>
      Math.max(0, Math.min(max, it.offsetLeft + it.offsetWidth / 2 - el.clientWidth / 2)),
    )
    const x = el.scrollLeft
    const target = dir > 0 ? stops.find((s) => s > x + 8) ?? max : [...stops].reverse().find((s) => s < x - 8) ?? 0
    el.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <section id="galleria" className="galleria" data-chapter={CH.galleria} data-nav="light" data-nav-solid="" aria-labelledby="galleria-title">
      <header className="ed-head gal-head">
        <ChapterMark num={g.num} name={g.name} />
        <h2 id="galleria-title" className="ed-title display">
          <Lines lines={g.title} />
        </h2>
        <p className="ed-lead">{g.lead}</p>
      </header>

      <div className="gal-wall" ref={wall}>
        <div className="gal-track" ref={track} tabIndex={0} role="region" aria-label={g.regionLabel}>
          <ul className="gal-list">
            {ORDER.map((o, i) => {
              const work = g.works.find((w) => w.key === o.key)
              const f = FORMAT[o.shape]
              if (!work) return null
              return (
                <li key={o.key} className={`opera opera-${o.shape}`} style={{ '--i': i } as CSSProperties}>
                  <figure>
                    <div className="opera-canvas">
                      <img
                        src={`${IMG}${o.key}.webp`}
                        srcSet={`${IMG}${o.key}-${f.small}.webp ${f.small}w, ${IMG}${o.key}.webp ${f.w}w`}
                        sizes={f.sizes}
                        width={f.w}
                        height={f.h}
                        alt={work.alt}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                    <figcaption className="cartello">
                      <span className="cartello-title">{work.title}</span>
                      <span className="cartello-medium">{g.medium}</span>
                    </figcaption>
                  </figure>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="lume" ref={lume} aria-hidden="true" />
      </div>

      <div className="gal-foot">
        <p className="gal-hint">
          <span className="hint-fine">{g.hintFine}</span>
          <span className="hint-touch">{g.hintTouch}</span>
        </p>
        <div className="gal-progress" aria-hidden="true"><span ref={bar} /></div>
        <div className="gal-nav">
          <button type="button" className="gal-btn" onClick={() => go(-1)} disabled={edge.start} aria-label={g.prev}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="gal-btn" onClick={() => go(1)} disabled={edge.end} aria-label={g.next}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}
