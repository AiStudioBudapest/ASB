import type { Catalog } from './types'

/**
 * SHOPIFY: ELŐKÉSZÍTETT ILLESZTÉSI PONT, MA NINCS BEKÖTVE (a webshop a demo katalógussal működik).
 *
 * A cél: amikor a SHARIKA Shopify-boltja kész, a webshop frontendje (ez az oldal) a Shopify Storefront API-n át olvassa a
 * termékeket és kezeli a kosarat, a fizetés pedig a Shopify biztonságos pénztárában történik (cart.checkoutUrl).
 * Az oldal többi része (kártyák, bolt, termékoldal, kosárfiók) nem változik, mert csak a `Catalog` felülettől függ.
 *
 * Teendők a bekötéskor (részletesen: README, „Shopify bekötése”):
 *  1. Shopify-oldalon: Headless / Storefront API hozzáférés, publikus Storefront access token (csak olvasás + kosár).
 *     A tokent a Vercelben kell megadni, NEM a kódba írni:  VITE_SHOPIFY_DOMAIN  és  VITE_SHOPIFY_STOREFRONT_TOKEN.
 *  2. Ebben a fájlban megírni a createShopifyCatalog()-ot (lekérdezések lent), és a catalog.ts-ben a demo helyett azt használni.
 *  3. A cart.ts négy függvényét átírni a Storefront Cart API-ra (cartCreate, cartLinesAdd, cartLinesUpdate, cartLinesRemove),
 *     a checkout() pedig a cart.checkoutUrl-re irányítson át.
 *  4. A forint árak a Shopify-ban tizedes szövegként jönnek („18900.0”): a ShopVariant.price teljes forint szám.
 *  5. A termék handle-je lesz az URL (/shop/<handle>), a variáns azonosítója (GID) a kosár kulcsa.
 */

export const SHOPIFY_DOMAIN: string | undefined = import.meta.env.VITE_SHOPIFY_DOMAIN
export const SHOPIFY_TOKEN: string | undefined = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN
/**
 * A Shopify negyedévente ad ki új API-verziót (pl. 2026-10); mindig meg kell adni egyet a kérésben.
 * Bekötéskor ellenőrizni: https://shopify.dev/docs/api/usage/versioning – és az aktuális stabil verziót beállítani.
 */
export const SHOPIFY_API_VERSION: string = import.meta.env.VITE_SHOPIFY_API_VERSION ?? '2026-10'

export function isShopifyConfigured(): boolean {
  return Boolean(SHOPIFY_DOMAIN && SHOPIFY_TOKEN)
}

/** Végpont: https://<domain>/api/<verzió>/graphql.json, fejléc: X-Shopify-Storefront-Access-Token. */
export const QUERIES = {
  products: `query Products($first: Int!) {
    products(first: $first) {
      nodes {
        id handle title description productType
        images(first: 6) { nodes { url width height altText } }
        variants(first: 20) { nodes { id title availableForSale price { amount currencyCode } } }
      }
    }
  }`,
  productByHandle: `query Product($handle: String!) {
    productByHandle(handle: $handle) {
      id handle title description productType
      images(first: 10) { nodes { url width height altText } }
      variants(first: 50) { nodes { id title availableForSale price { amount currencyCode } } }
    }
  }`,
  cartCreate: `mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) { cart { id checkoutUrl } userErrors { message } }
  }`,
  cartLinesAdd: `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { id checkoutUrl } userErrors { message } }
  }`,
  cartLinesUpdate: `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { id checkoutUrl } userErrors { message } }
  }`,
  cartLinesRemove: `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { id checkoutUrl } userErrors { message } }
  }`,
} as const

/** MÉG NINCS MEGÍRVA: a Shopify-bekötés (lásd fent). A catalog.ts szándékosan nem használja. */
export function createShopifyCatalog(): Catalog {
  throw new Error('A Shopify még nincs bekötve (lásd src/shop/shopify.ts és a README).')
}
