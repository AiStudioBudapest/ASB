'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Animation d'arrivée : viseur d'appareil photo qui fait la mise au point, déclic d'obturateur (flash),
 * puis le nom « Anthony Saez » glisse du viseur et vient se poser sur le grand nom de l'accueil (pour ne
 * pas afficher le nom deux fois). Une seule fois par visite (sessionStorage), seulement sur la page
 * d'accueil, jamais avec « réduire les animations ». Le script inline du <head> pose `intro-on` et
 * `fly-on` sur <html> (avant l'affichage, pour éviter tout clignotement) ; `fly-on` cache le vrai titre
 * le temps du vol. Ce composant joue la séquence puis retire les classes.
 * « Passer » / Échap / clic = fin immédiate.
 * Piège : les classes de <html> ne doivent pas porter le même nom que les éléments (`.intro`, `.intro-name`).
 */
export default function Intro({ skip }: { skip: string }) {
  const [phase, setPhase] = useState<'in' | 'lock' | 'flash' | 'out' | 'done'>('in')
  const timers = useRef<number[]>([])
  const nameRef = useRef<HTMLDivElement>(null)
  const vfRef = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)
  const doc = () => document.documentElement

  useEffect(() => {
    if (!doc().classList.contains('intro-on')) { setPhase('done'); doc().classList.remove('fly-on'); return }
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }

    // Départ : sous le viseur, petit. Arrivée : exactement sur le titre de l'accueil (même police, même taille),
    // mesurée au moment du vol (la mise en page est alors stable).
    const name = nameRef.current, vf = vfRef.current
    const h1 = () => document.querySelector<HTMLElement>('.hero2-name:not(.intro-name)')
    let from = ''
    if (name && vf && h1()) {
      const fs = parseFloat(getComputedStyle(h1()!).fontSize) || 100
      const s = Math.min(1, 15 / fs)
      const w = name.offsetWidth, vr = vf.getBoundingClientRect()
      from = `translate(${vr.left + vr.width / 2 - (w * s) / 2}px, ${vr.bottom + 22}px) scale(${s})`
      name.style.transform = from
    }
    const target = () => {
      const t = h1(); if (!t) return ''
      const hr = t.getBoundingClientRect()
      // le titre est dans un bloc qui monte de 40 px à l'arrivée : on vise sa position finale
      const par = t.closest('.hero2-in')
      const dy = par ? new DOMMatrix(getComputedStyle(par).transform).m42 : 0
      return hr.width ? `translate(${hr.left}px, ${hr.top - dy}px) scale(1)` : ''
    }

    at(1050, () => setPhase('lock'))
    at(1650, () => setPhase('flash'))
    at(1800, () => {
      setPhase('out'); doc().classList.remove('intro-on')
      const to = from ? target() : ''
      if (name && to) {
        const a = name.animate([{ transform: from }, { transform: to }], { duration: 1300, easing: 'cubic-bezier(.22,.7,.2,1)', fill: 'forwards' })
        anim.current = a
        a.onfinish = land
      } else land()
    })
    try { sessionStorage.setItem('as_intro', '1') } catch {}
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish() }
    window.addEventListener('keydown', onKey)
    return () => { timers.current.forEach(clearTimeout); anim.current?.cancel(); window.removeEventListener('keydown', onKey) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function land() { doc().classList.remove('fly-on'); setPhase('done') }
  function finish() {
    timers.current.forEach(clearTimeout)
    anim.current?.cancel()
    doc().classList.remove('intro-on')
    land()
  }
  if (phase === 'done') return null
  return (
    <>
      <div className={`intro intro-${phase}`} aria-hidden={phase === 'out' ? true : undefined} onClick={finish}>
        <div className="intro-vf" ref={vfRef}>
          <i className="vf-c vf-tl" /><i className="vf-c vf-tr" /><i className="vf-c vf-bl" /><i className="vf-c vf-br" />
          <span className="vf-cross" />
          <span className="vf-focus" />
          <span className="vf-rec"><b />REC</span>
        </div>
        <div className="intro-flash" />
        <button type="button" className="intro-skip" onClick={e => { e.stopPropagation(); finish() }}>{skip}</button>
      </div>
      <div className="hero2-name intro-name" ref={nameRef} aria-hidden>Anthony<br />Saez</div>
    </>
  )
}
