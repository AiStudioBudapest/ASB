'use client'
import { useEffect } from 'react'

/** Léger effet de profondeur : écrit la position de défilement dans --sy du hero (le grand mot bouge moins vite que le portrait). */
export default function HeroFx() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero2')
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, last = -1
    const f = () => {
      raf = 0
      const y = Math.min(window.scrollY, hero.offsetHeight)
      if (y !== last) { last = y; hero.style.setProperty('--sy', String(y)) }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(f) }
    f(); window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  return null
}
