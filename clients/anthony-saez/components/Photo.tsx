import type { Pic } from '@/lib/content'

/** Image responsive : AVIF puis WebP, plusieurs largeurs, dimensions réservées (pas de saut de page). */
export default function Photo({ p, sizes, eager, className = '', position }: { p: Pic; sizes: string; eager?: boolean; className?: string; position?: string }) {
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={p.avif} sizes={sizes} />
      <source type="image/webp" srcSet={p.webp} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} style={position ? { objectPosition: position } : undefined} />
    </picture>
  )
}
