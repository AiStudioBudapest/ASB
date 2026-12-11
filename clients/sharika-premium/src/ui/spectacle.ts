import { finePointer, reduceMotion } from './dom'

/** Premium extrák: a hero egérrel mozduló mélysége és a vízszintesen görgetett Lookbook. Érintőképernyőn / mozgáscsökkentésnél: natív, egyszerű változat. */
export function initSpectacle(): void {
  heroParallax()
  lookbook()
}

function heroParallax(): void {
  const hero = document.querySelector<HTMLElement>('.hero')
  if (!hero || !finePointer || reduceMotion) return
  let raf = 0
  let tx = 0
  let ty = 0
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const r = hero.getBoundingClientRect()
    tx = (e.clientX - r.left) / r.width - 0.5
    ty = (e.clientY - r.top) / r.height - 0.5
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; hero.style.setProperty('--mx', tx.toFixed(3)); hero.style.setProperty('--my', ty.toFixed(3)) })
  })
  hero.addEventListener('pointerleave', () => { hero.style.setProperty('--mx', '0'); hero.style.setProperty('--my', '0') })
}

function lookbook(): void {
  const sec = document.getElementById('lookbook')
  const track = sec?.querySelector<HTMLElement>('.look__track')
  const bar = sec?.querySelector<HTMLElement>('.look__bar i')
  if (!sec || !track || !bar) return
  const mq = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)')
  let pinned = false
  let dist = 0
  const measure = (): void => {
    pinned = mq.matches && !reduceMotion
    sec.classList.toggle('look--pinned', pinned)
    if (!pinned) { sec.style.removeProperty('height'); track.style.removeProperty('transform'); return }
    dist = Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? 0))
    sec.style.height = `${window.innerHeight + dist}px`
    update()
  }
  const update = (): void => {
    if (!pinned) return
    const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / Math.max(1, dist)))
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`
    bar.style.transform = `scaleX(${p.toFixed(3)})`
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', measure)
  mq.addEventListener('change', measure)
  window.addEventListener('load', measure)
  measure()
}
