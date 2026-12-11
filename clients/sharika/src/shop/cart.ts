import { catalog } from './catalog'
import type { CartLine, CartSnapshot, CheckoutResult } from './types'

/**
 * A kosár. Ma a böngésző localStorage-ában él (kulcs: sharika_cart_v1) csak {variáns, darabszám} párokat tárolva:
 * az árakat és a neveket mindig a katalógusból olvassa, így a Shopify-ra váltáskor sem kerülhet elavult ár a kosárba.
 * A Shopify bekötésekor a `add/setQty/remove/snapshot/checkout` négy függvény belseje cserélődik
 * (Storefront API: cartCreate, cartLinesAdd/Update/Remove, cart.checkoutUrl), a külső felületük marad (lásd shopify.ts).
 */

const KEY = 'sharika_cart_v1'
export const MAX_QTY = 20

interface Stored { v: string; q: number }

const clamp = (q: number): number => Math.max(0, Math.min(MAX_QTY, Math.floor(q)))
const listeners = new Set<() => void>()

function read(): Stored[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((x): x is Stored => !!x && typeof (x as Stored).v === 'string' && Number.isFinite((x as Stored).q))
      .map((x) => ({ v: x.v, q: clamp(x.q) }))
      .filter((x) => x.q > 0)
  } catch {
    return []
  }
}

let lines: Stored[] = read()

function commit(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines))
  } catch {
    /* privát mód / tele a tár: a kosár ekkor csak az oldal bezárásáig él */
  }
  listeners.forEach((fn) => fn())
}

// Másik fülön végzett módosítás
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  lines = read()
  listeners.forEach((fn) => fn())
})

export const cart = {
  /** Darabszám összesen (szinkron: a jelvényhez). */
  count(): number {
    return lines.reduce((n, l) => n + l.q, 0)
  },

  subscribe(fn: () => void): () => void {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },

  add(variantId: string, quantity = 1): void {
    const line = lines.find((l) => l.v === variantId)
    if (line) line.q = clamp(line.q + quantity)
    else lines.push({ v: variantId, q: clamp(quantity) })
    lines = lines.filter((l) => l.q > 0)
    commit()
  },

  setQty(variantId: string, quantity: number): void {
    const line = lines.find((l) => l.v === variantId)
    if (!line) return
    line.q = clamp(quantity)
    lines = lines.filter((l) => l.q > 0)
    commit()
  },

  remove(variantId: string): void {
    lines = lines.filter((l) => l.v !== variantId)
    commit()
  },

  clear(): void {
    lines = []
    commit()
  },

  /** A kosár tartalma a katalógus adataival (nevek, képek, árak). A már nem létező termékek kimaradnak. */
  async snapshot(): Promise<CartSnapshot> {
    const products = await catalog.products()
    const out: CartLine[] = []
    for (const l of lines) {
      for (const product of products) {
        const variant = product.variants.find((v) => v.id === l.v)
        if (variant) {
          out.push({ product, variant, quantity: l.q, lineTotal: variant.price * l.q })
          break
        }
      }
    }
    return {
      lines: out,
      count: out.reduce((n, l) => n + l.quantity, 0),
      subtotal: out.reduce((n, l) => n + l.lineTotal, 0),
    }
  },

  /** Fizetés. A bemutató boltban nincs: a gomb inaktív. Shopify-nál: a kosár létrehozása és átirányítás a cart.checkoutUrl-re. */
  async checkout(): Promise<CheckoutResult> {
    if (catalog.kind === 'demo') return { ok: false, reason: 'demo' }
    return { ok: false, reason: 'error' }
  },
}
