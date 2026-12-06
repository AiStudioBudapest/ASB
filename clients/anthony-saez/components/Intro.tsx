'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Animation d'arrivée : viseur d'appareil photo qui fait la mise au point, déclic d'obturateur (flash),
 * puis révélation de l'accueil. Une seule fois par visite (sessionStorage), seulement sur la page d'accueil,
 * jamais avec « réduire les animations ». Le script inline du <head> pose `intro-on` sur <html> (avant
 * l'affichage, pour éviter tout clignotement) ; ce composant joue la séquence puis retire la classe.
 * « Passer » / Échap / clic = fin immédiate.
 */
export default function Intro({ label, skip }: { label: string; skip: string }) {
  const [phase, setPhase] = useState<'in' | 'lock' | 'flash' | 'out' | 'done'>('in')
  const timers = useRef<number[]>([])
  const doc = () => document.documentElement

  useEffect(() => {
    if (!doc().classList.contains('intro-on')) { setPhase('done'); return }
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }
    at(1050, () => setPhase('lock'))
    at(1650, () => setPhase('flash'))
    at(1800, () => { setPhase('out'); doc().classList.remove('intro-on') })
    at(2600, () => setPhase('done'))
    try { sessionStorage.setItem('as_intro', '1') } catch {}
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish() }
    window.addEventListener('keydown', onKey)
    return () => { timers.current.forEach(clearTimeout); window.removeEventListener('keydown', onKey) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function finish() {
    timers.current.forEach(clearTimeout)
    doc().classList.remove('intro-on')
    setPhase('done')
  }
  if (phase === 'done') return null
  return (
    <div className={`intro intro-${phase}`} aria-hidden={phase === 'out' ? true : undefined} onClick={finish}>
      <div className="intro-vf">
        <i className="vf-c vf-tl" /><i className="vf-c vf-tr" /><i className="vf-c vf-bl" /><i className="vf-c vf-br" />
        <span className="vf-cross" />
        <span className="vf-focus" />
        <span className="vf-rec"><b />REC</span>
        <span className="vf-name">{label}</span>
      </div>
      <div className="intro-flash" />
      <button type="button" className="intro-skip" onClick={e => { e.stopPropagation(); finish() }}>{skip}</button>
    </div>
  )
}
