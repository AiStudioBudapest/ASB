// A bolt adatmodellje. Szándékosan nem függ a forrástól: ma a src/data/products.json (demo),
// később a Shopify Storefront API ugyanezekbe a típusokba fordítva (lásd shopify.ts és a README „Shopify” részét).

export type CategoryId = 'gyuru' | 'nyaklanc' | 'fulbevalo' | 'karkoto'

/** Szöveg nyelvenként (hu kötelező, en és de ha van). Hiányzó nyelvnél a magyar jelenik meg. */
export interface Localized {
  hu: string
  en?: string
  de?: string
}

export interface ShopImage {
  src: string
  srcset?: string
  width: number
  height: number
  alt: Localized
}

export interface ShopVariant {
  /** Shopify-nál a ProductVariant GID (pl. gid://shopify/ProductVariant/123). */
  id: string
  title: Localized
  /** Teljes forintban (Ft). Shopify-nál a `price.amount` szám. */
  price: number
  available: boolean
}

export interface ShopCategory {
  id: CategoryId
  title: Localized
}

export interface ShopProduct {
  id: string
  /** Az URL-ben: /shop/<handle>. Shopify-nál a termék `handle` mezője. */
  handle: string
  category: CategoryId
  title: Localized
  description: Localized
  images: ShopImage[]
  variants: ShopVariant[]
  /** Mintatermék (a bemutató boltban igaz); a valódi Shopify-termékeknél hamis. */
  demo: boolean
  /** CSS object-position a kártyaképhez (opcionális). */
  focus?: string
}

export interface CartLine {
  product: ShopProduct
  variant: ShopVariant
  quantity: number
  lineTotal: number
}

export interface CartSnapshot {
  lines: CartLine[]
  /** A kosárban lévő darabok száma összesen. */
  count: number
  subtotal: number
}

export interface CheckoutResult {
  ok: boolean
  /** Shopify-nál a `cart.checkoutUrl`, ahová a vásárlót átirányítjuk. */
  url?: string
  reason?: 'demo' | 'empty' | 'error'
}

/** A termékek forrása. Új forrás (Shopify) = új megvalósítás ugyanezzel a felülettel. */
export interface Catalog {
  readonly kind: 'demo' | 'shopify'
  categories(): Promise<ShopCategory[]>
  products(): Promise<ShopProduct[]>
  product(handle: string): Promise<ShopProduct | null>
}
