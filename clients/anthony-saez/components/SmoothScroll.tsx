'use client'
import { useEffect } from 'react'
import Lenis from 'lenis'

/** Défilement doux à la molette (comme le site principal). Inactif avec « réduire les animations » ; le tactile reste natif. */
export default function SmoothScroll() {
  useEffect(() => {
    // lien vers une ancre : la mise en page bouge encore au chargement, on se recale une fois tout chargé
    const el = () => location.hash && document.getElementById(location.hash.slice(1))
    const go = () => setTimeout(() => { const t = el(); if (t) t.scrollIntoView() }, 100)
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true })
  }, [])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.1, easing: (t: number) => 1 - Math.pow(1 - t, 3), smoothWheel: true })
    let raf = 0
    const tick = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [])
  return null
}
