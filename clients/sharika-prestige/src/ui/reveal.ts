import { $$, reduceMotion } from './dom'

/** „Megjelenés görgetésre”: a .rv elemek a képernyőre érve kapják a .in osztályt (JS és mozgás nélkül mindig láthatók). */
let io: IntersectionObserver | null = null

export function initReveal(): void {
  if (!('IntersectionObserver' in window) || reduceMotion) {
    document.documentElement.classList.add('no-io')
    return
  }
  io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue
        en.target.classList.add('in')
        io?.unobserve(en.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )
  observeReveal(document)
}

/** Később beszúrt elemek (termékkártyák) bekapcsolása; a szomszédos kártyák kis késleltetéssel jönnek. */
export function observeReveal(scope: ParentNode): void {
  if (!io) return
  const els = $$('.rv:not(.in)', scope)
  els.forEach((el, i) => {
    if (el.closest('.pgrid')) el.style.setProperty('--d', `${Math.min(i % 4, 3) * 0.08}s`)
    io?.observe(el)
  })
}
