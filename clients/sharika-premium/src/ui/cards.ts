import { catalog } from '../shop/catalog'
import { esc, formatPrice, pick } from '../shop/format'
import type { ShopCategory, ShopProduct } from '../shop/types'
import { LANG, t } from '../texts'
import { icon } from './dom'
import { isFav } from './fav'

let cats: ShopCategory[] | null = null
const catName = new Map<string, string>()

/** A kategóriák nevei a kártyákhoz (egyszer betöltve). */
export async function loadCategories(): Promise<ShopCategory[]> {
  if (!cats) {
    cats = await catalog.categories()
    cats.forEach((c) => catName.set(c.id, pick(c.title)))
  }
  return cats
}

export const productUrl = (p: ShopProduct): string => `/shop/${encodeURIComponent(p.handle)}`

export function minPrice(p: ShopProduct): number {
  return Math.min(...p.variants.map((v) => v.price))
}

/** Egy termékkártya. Több variánsnál (pl. gyűrűméret) a gomb a termékoldalra visz, egyébnél azonnal kosárba tesz. */
export function productCard(p: ShopProduct): string {
  const img = p.images[0]
  const name = pick(p.title)
  const single = p.variants.length === 1 && p.variants[0].available
  const action = single
    ? `<button class="btn btn--wine btn--sm" type="button" data-add="${esc(p.variants[0].id)}" aria-label="${esc(`${t.add}: ${name}`)}">${t.add}<span class="btn__ic">${icon('plus')}</span></button>`
    : `<a class="btn btn--line btn--sm" href="${productUrl(p)}" aria-label="${esc(`${t.options}: ${name}`)}">${t.options}<span class="btn__ic">${icon('arrow')}</span></a>`
  const multi = new Set(p.variants.map((v) => v.price)).size > 1
  const price = `<span>${formatPrice(minPrice(p))}</span>`
  // Magyarul az ár után áll a „-tól”, angolul/németül előtte a „from” / „ab”.
  const priceHTML = !multi ? price : LANG === 'hu' ? `${price}<span class="pcard__from">${t.from}</span>` : `<span class="pcard__from pcard__from--pre">${t.from}</span> ${price}`
  return `<article class="pcard rv">
  <a class="pcard__img" href="${productUrl(p)}" tabindex="-1" aria-hidden="true"${p.focus ? ` style="--focus-pos:${esc(p.focus)}"` : ''}>
    <img src="${esc(img.src)}"${img.srcset ? ` srcset="${esc(img.srcset)}" sizes="(min-width:1100px) 22vw, (min-width:760px) 30vw, 46vw"` : ''} width="${img.width}" height="${img.height}" alt="" loading="lazy" decoding="async" />
    ${p.demo ? `<span class="pcard__tag">${t.demoTag}</span>` : ''}
  </a>
  <button class="fav" type="button" data-fav="${esc(p.id)}" aria-pressed="${isFav(p.id)}" aria-label="${esc(t.favAria(name))}">${icon('heart')}</button>
  <div class="pcard__body">
    <p class="pcard__cat">${esc(catName.get(p.category) ?? '')}</p>
    <h3 class="pcard__name"><a href="${productUrl(p)}">${esc(name)}</a></h3>
    <p class="pcard__price">${priceHTML}</p>
    <div class="pcard__act">${action}</div>
  </div>
</article>`
}

/** A kategóriaszűrő gombjai (az első a „Mind”). */
export function filterButtons(categories: ShopCategory[], active: string): string {
  const mk = (id: string, label: string): string =>
    `<button type="button" data-cat="${esc(id)}" aria-pressed="${id === active}">${esc(label)}</button>`
  return mk('all', t.all) + mk('fav', t.favFilter) + categories.map((c) => mk(c.id, pick(c.title))).join('')
}
