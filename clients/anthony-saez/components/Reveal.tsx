'use client'
import { useEffect, useRef, type ReactNode, type ElementType } from 'react'

/**
 * La photo « se développe » quand elle entre à l'écran. Rien n'est caché tant que le script n'a pas pris la main
 * (et jamais ce qui est déjà visible) : si le JavaScript ne se charge pas, tout reste lisible.
 */
export default function Reveal({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || el.getBoundingClientRect().top < window.innerHeight) return
    el.classList.add('reveal')
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    io.observe(el)
    return () => { io.disconnect(); el.classList.remove('reveal', 'in') }
  }, [])
  return <Tag ref={ref} className={className}>{children}</Tag>
}
