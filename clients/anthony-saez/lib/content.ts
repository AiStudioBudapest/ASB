import site from '@/content/site.json'
import data from '@/content/photos.json'
import interiors from '@/content/projects/interiors.json'
import type { L, Lang } from './i18n'

export { site }

export const UNIVERSES = ['interiors', 'portraits', 'landscapes', 'art-of-nude'] as const
export type Universe = (typeof UNIVERSES)[number]
export const SERVICES = ['real-estate', 'portraits', 'business', 'hospitality', 'artistic', 'editing'] as const
export type Service = (typeof SERVICES)[number]
/** Groupes de prix (content/prices.json, dans l'ordre) rattachés à chaque service. */
export const SERVICE_PRICES: Record<Service, number[]> = { 'real-estate': [0, 1], portraits: [2], business: [3, 6], hospitality: [4, 5], artistic: [], editing: [] }

type Meta = { universe: string; chapter: string; tier: string; w: number; h: number; widths: number[]; alt: L }
const photos = data.photos as Record<string, Meta>
export const pairs = data.pairs as [string, string][]

/** Données d'une image prêtes pour <Photo> et la visionneuse. */
export type Pic = { id: string; alt: string; w: number; h: number; avif: string; webp: string; src: string }
export function pic(id: string, lang: Lang): Pic {
  const m = photos[id]
  if (!m) throw new Error('photo inconnue : ' + id)
  const set = (ext: string) => m.widths.map(w => `/photos/${id}-${w}.${ext} ${w}w`).join(', ')
  return { id, alt: m.alt[lang] ?? m.alt.en, w: m.w, h: m.h, avif: set('avif'), webp: set('webp'), src: `/photos/${id}-${m.widths[Math.min(1, m.widths.length - 1)]}.webp` }
}
/** Photos d'un univers (et d'un chapitre), dans l'ordre du catalogue. */
export const idsOf = (universe: Universe, chapter?: string) =>
  Object.keys(photos).filter(id => photos[id].universe === universe && (chapter === undefined || photos[id].chapter === chapter))
export const tierOf = (id: string) => photos[id].tier

export const videos = interiors.film.videos as { url: string; poster: string; title: L }[]

/** Toutes les pages (hors préfixe de langue) : sert au routage statique et au sitemap. */
export function allPaths(): string[][] {
  return [[], ['portfolio'], ['services'], ['about'], ['contact'], ...UNIVERSES.map(u => ['portfolio', u]), ...SERVICES.map(s => ['services', s])]
}
