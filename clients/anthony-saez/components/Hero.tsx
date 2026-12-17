'use client'
import { useEffect, useState, type ReactNode } from 'react'
import type { Pic } from '@/lib/content'
import Photo from './Photo'

/**
 * Entrée de l'exposition : trois photos originales en fondu lent, la première « se met au point » à l'arrivée.
 * Bouton pause (WCAG 2.2.2) ; aucun défilement automatique avec « réduire les animations ».
 */
export default function Hero({ slides, labels, children }: { slides: { p: Pic; position: string; room: string }[]; labels: { pause: string; play: string }; children: ReactNode }) {
  const [i, setI] = useState(0)
  const [run, setRun] = useState(false)
  const [loaded, setLoaded] = useState(1)

  useEffect(() => { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setRun(true) }, [])
  useEffect(() => {
    if (!run) return
    // la photo suivante n'est chargée qu'après la première, pour ne pas ralentir l'arrivée
    const preload = window.setTimeout(() => setLoaded(v => Math.min(slides.length, Math.max(v, i + 2))), 2500)
    const t = window.setTimeout(() => { if (!document.hidden) setI(v => (v + 1) % slides.length) }, 6500)
    return () => { clearTimeout(t); clearTimeout(preload) }
  }, [run, i, slides.length])

  return (
    <section className="hero">
      <div className="absolute inset-0">
        {slides.slice(0, loaded).map((s, k) => (
          <div key={s.p.id} className={`hero-slide ${k === i ? 'is-on' : ''} ${k === 0 ? 'focus-pull' : ''}`} aria-hidden={k !== i}>
            <Photo p={s.p} sizes="100vw" eager={k === 0} position={s.position} className="h-full w-full object-cover" />
          </div>
        ))}
        <div className="hero-veil" />
      </div>
      {children}
      <div className="absolute bottom-4 right-[var(--gutter)] flex items-center gap-4">
        <span className="label hidden text-bone/80 sm:inline">{slides[i].room}</span>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-bone/80 hover:text-light" aria-label={run ? labels.pause : labels.play} onClick={() => setRun(r => !r)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>{run ? <path d="M2 1h3v12H2zM9 1h3v12H9z" /> : <path d="M2 1l11 6-11 6z" />}</svg>
        </button>
      </div>
    </section>
  )
}
