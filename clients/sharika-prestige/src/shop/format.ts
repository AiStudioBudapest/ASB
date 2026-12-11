import { LANG } from '../texts'
import type { Localized } from './types'

export const NBSP = ' '

/** 18900 → „18 900 Ft” (a számjegycsoportok és az „Ft” előtt sem törhet a sor). */
export function formatPrice(amount: number): string {
  const n = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  return `${n}${NBSP}Ft`
}

/** A kiválasztott nyelv szövege, ennek hiányában a magyar. */
export function pick(l: Localized): string {
  return l[LANG] ?? l.hu
}

/** Egy kis segéd a HTML-be írt szövegekhez (a Shopify-ból érkező nevek sem kerülhetnek nyersen az oldalba). */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
