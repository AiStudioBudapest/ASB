import raw from '../data/products.json'
import type { Catalog, CategoryId, Localized, ShopCategory, ShopImage, ShopProduct, ShopVariant } from './types'

/**
 * Termékforrás: ma a bemutató (demo) katalógus a src/data/products.json fájlból.
 * A Shopify bekötésekor ide kerül a `createShopifyCatalog()` (shopify.ts), a többi kód nem változik.
 */

interface RawImage { slug: string; width: number; height: number; sizes: number[]; alt: Localized }
interface RawProduct {
  id: string
  handle: string
  category: CategoryId
  demo: boolean
  focus?: string
  title: Localized
  description: Localized
  images: RawImage[]
  variants: ShopVariant[]
}
interface RawCatalog { categories: ShopCategory[]; products: RawProduct[] }

function toImage(r: RawImage): ShopImage {
  const mid = r.sizes.includes(1024) ? 1024 : r.sizes[r.sizes.length - 1]
  return {
    src: `/img/${r.slug}-${mid}.webp`,
    srcset: r.sizes.map((w) => `/img/${r.slug}-${w}.webp ${w}w`).join(', '),
    width: r.width,
    height: r.height,
    alt: r.alt,
  }
}

function createDemoCatalog(): Catalog {
  const data = raw as unknown as RawCatalog
  const products: ShopProduct[] = data.products.map((p) => ({
    id: p.id,
    handle: p.handle,
    category: p.category,
    title: p.title,
    description: p.description,
    images: p.images.map(toImage),
    variants: p.variants,
    demo: p.demo,
    focus: p.focus,
  }))
  const categories = data.categories
  return {
    kind: 'demo',
    categories: () => Promise.resolve(categories),
    products: () => Promise.resolve(products),
    product: (handle) => Promise.resolve(products.find((p) => p.handle === handle) ?? null),
  }
}

export const catalog: Catalog = createDemoCatalog()

/** Egy variáns és a hozzá tartozó termék a variáns azonosítója alapján (a kosár ezzel dolgozik). */
export async function findVariant(variantId: string): Promise<{ product: ShopProduct; variant: ShopVariant } | null> {
  const products = await catalog.products()
  for (const product of products) {
    const variant = product.variants.find((v) => v.id === variantId)
    if (variant) return { product, variant }
  }
  return null
}
