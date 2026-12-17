'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Pic } from '@/lib/content'
import Photo from './Photo'
import Reveal from './Reveal'

export type HangItem = Pic & { className?: string; style?: CSSProperties; caption?: string; sizes?: string }
export type Labels = { close: string; prev: string; next: string; counter: string; open: string }

/**
 * Accrochage + visionneuse plein écran. La mise en place est donnée par les classes (« hang-rows », « hang-cols »…).
 * La visionneuse est un <dialog> natif : focus piégé et Échap gérés par le navigateur ; flèches et balayage ici.
 */
export default function Hang({ items, labels, className = '' }: { items: HangItem[]; labels: Labels; className?: string }) {
  const [i, setI] = useState<number | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const touch = useRef(0)
  const n = items.length
  const go = (d: number) => setI(v => (v === null ? v : (v + d + n) % n))
  const open = i !== null

  useEffect(() => {
    const d = dlg.current
    if (!d || !open) return
    if (!d.open) d.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [open])

  const cur = i === null ? null : items[i]
  return (
    <>
      <ul className={className}>
        {items.map((p, k) => (
          <li key={p.id} className={p.className} style={p.style}>
            <Reveal>
              <button type="button" className="frame" aria-label={`${labels.open}: ${p.alt}`} onClick={() => setI(k)}>
                <Photo p={p} sizes={p.sizes || '(min-width: 1024px) 45vw, 100vw'} />
              </button>
            </Reveal>
            {p.caption && <p className="cartel">{p.caption}</p>}
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className="viewer"
        data-lenis-prevent
        aria-label={cur?.alt}
        onClose={() => setI(null)}
        onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
        onTouchStart={e => { touch.current = e.touches[0].clientX }}
        onTouchEnd={e => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) }}
      >
        {cur && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 py-2">
              <span className="label" aria-live="polite">{labels.counter.replace('{n}', String(i! + 1)).replace('{total}', String(n))}</span>
              <button type="button" autoFocus className="label min-h-[44px] min-w-[44px] px-2 hover:text-light" onClick={() => dlg.current?.close()}>{labels.close}</button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20" onClick={e => { if (e.target === e.currentTarget) dlg.current?.close() }}>
              <picture className="contents">
                <source type="image/avif" srcSet={cur.avif} sizes="100vw" />
                <source type="image/webp" srcSet={cur.webp} sizes="100vw" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={cur.id} src={cur.src} alt={cur.alt} width={cur.w} height={cur.h} className="viewer-img" />
              </picture>
              {n > 1 && <>
                <button type="button" className="viewer-arrow left-0 sm:left-4" aria-label={labels.prev} onClick={() => go(-1)}>←</button>
                <button type="button" className="viewer-arrow right-0 sm:right-4" aria-label={labels.next} onClick={() => go(1)}>→</button>
              </>}
            </div>
            <p className="px-5 py-4 text-center text-sm text-stone">{cur.alt}</p>
          </div>
        )}
      </dialog>
    </>
  )
}
