import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { finePointer, prefersReducedMotion } from './tier'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

// Défilement lissé uniquement à la souris (tactile et pavé tactile : défilement natif),
// mêmes réglages que le site Prémium et le site de l'agence (1,1 s, sortie cubique).
export function initSmoothScroll(): () => void {
  if (!finePointer() || prefersReducedMotion()) return () => {}
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToTarget(target: string | HTMLElement | number) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4 })
    return
  }
  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior, block: 'start' })
}

export function stopScroll(stop: boolean) {
  if (lenis) {
    if (stop) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = stop ? 'hidden' : ''
}
