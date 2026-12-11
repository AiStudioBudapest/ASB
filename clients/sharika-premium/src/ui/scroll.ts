import Lenis from 'lenis'
import { finePointer, reduceMotion } from './dom'

/** Sima görgetés csak egérrel; érintőképernyőn, érintőpadon és mozgáscsökkentésnél a böngésző saját görgetése marad. */
let lenis: Lenis | null = null
let locks = 0

export function initScroll(): void {
  if (!finePointer || reduceMotion || lenis) return
  lenis = new Lenis({ duration: 1.1, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  const tick = (time: number): void => {
    lenis?.raf(time)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

export function scrollToEl(target: Element | null, instant = false): void {
  if (!target) return
  // A Lenis a cél scroll-margin-top értékét magától levonja, ezért nincs külön eltolás.
  if (lenis && !instant) lenis.scrollTo(target as HTMLElement, { duration: 1.5 })
  else target.scrollIntoView({ behavior: reduceMotion || instant ? 'auto' : 'smooth', block: 'start' })
}

export function scrollToTop(): void {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 })
  else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}

/** A lap görgetésének zárolása (menü, kosárfiók). Több zár egyszerre is lehet. */
export function lockScroll(lock: boolean): void {
  locks = Math.max(0, locks + (lock ? 1 : -1))
  const on = locks > 0
  document.documentElement.classList.toggle('is-locked', on)
  if (on) lenis?.stop()
  else lenis?.start()
}
