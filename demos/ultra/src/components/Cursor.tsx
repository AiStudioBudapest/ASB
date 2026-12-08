import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { seq } from '../lib/seq'

// Souris uniquement (jamais au doigt) : un anneau qui suit le pointeur avec un léger retard
// et s'ouvre sur ce qui est cliquable. Le pointeur du système reste visible. La même écoute
// alimente la légère parallaxe de la pizza 3D.

const INTERACTIVE = 'a, button, label, select, input, summary, [data-cursor]'

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let x = -100, y = -100, cx = -100, cy = -100, visible = false

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      seq.pointerX = (x / window.innerWidth) * 2 - 1
      seq.pointerY = (y / window.innerHeight) * 2 - 1
      if (!visible) {
        visible = true
        cx = x
        cy = y
        el.classList.add('is-visible')
      }
      const target = e.target instanceof Element ? e.target : null
      el.classList.toggle('is-active', !!target?.closest(INTERACTIVE))
    }
    const onLeave = () => {
      visible = false
      el.classList.remove('is-visible')
    }
    const tick = () => {
      if (!visible) return
      cx += (x - cx) * 0.22
      cy += (y - cy) * 0.22
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    gsap.ticker.add(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      gsap.ticker.remove(tick)
    }
  }, [])

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor-ring" />
    </div>
  )
}
