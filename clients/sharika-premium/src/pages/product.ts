import { catalog } from '../shop/catalog'
import { cart, MAX_QTY } from '../shop/cart'
import { esc, formatPrice, pick } from '../shop/format'
import type { ShopImage, ShopProduct } from '../shop/types'
import { t } from '../texts'
import { $, $$, icon } from '../ui/dom'
import { cartUI } from '../ui/cart-ui'
import { loadCategories, productCard } from '../ui/cards'
import { observeReveal } from '../ui/reveal'

/** A termék azonosítója az URL-ből: /shop/<handle> (élesben), vagy ?h=<handle> (tartalék). */
function handleFromUrl(): string {
  const parts = location.pathname.split('/').filter(Boolean)
  if (parts[0] === 'shop' && parts[1]) return decodeURIComponent(parts[1])
  return new URLSearchParams(location.search).get('h') ?? ''
}

function imgAttrs(img: ShopImage, sizes: string): string {
  return `src="${esc(img.src)}"${img.srcset ? ` srcset="${esc(img.srcset)}" sizes="${sizes}"` : ''} width="${img.width}" height="${img.height}"`
}

function notFound(): string {
  return `<div class="pdp__missing">
  <h1 class="pdp__title">${t.pdp.notFound}</h1>
  <p>${t.pdp.notFoundText}</p>
  <a class="btn btn--wine" href="/shop">${t.pdp.backToShop}<span class="btn__ic">${icon('arrow')}</span></a>
</div>`
}

function pdpHTML(p: ShopProduct, catLabel: string): string {
  const name = pick(p.title)
  const first = p.variants.find((v) => v.available) ?? p.variants[0]
  const gallery = p.images
  const thumbs =
    gallery.length > 1
      ? `<div class="pdp__thumbs" role="group" aria-label="${t.images}">${gallery
          .map(
            (g, i) =>
              `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="${esc(t.pdp.gallery(i + 1, gallery.length))}"><img src="${esc(g.src.replace('-1024', '-640'))}" width="${g.width}" height="${g.height}" alt="" loading="lazy" decoding="async" /></button>`,
          )
          .join('')}</div>`
      : ''
  const options =
    p.variants.length > 1
      ? `<fieldset class="opt"><legend class="opt__lab">${t.pdp.size}</legend><div class="opt__list">${p.variants
          .map(
            (v) =>
              `<label class="opt__btn${v.available ? '' : ' is-off'}"><input type="radio" name="variant" value="${esc(v.id)}"${v.id === first.id ? ' checked' : ''}${v.available ? '' : ' disabled'} /><span>${esc(pick(v.title))}</span></label>`,
          )
          .join('')}</div></fieldset>`
      : ''
  return `<div class="pdp__gallery">
  <div class="pdp__main"${p.focus ? ` style="--focus-pos:${esc(p.focus)}"` : ''}><img id="pdpImg" ${imgAttrs(gallery[0], '(min-width:900px) 44vw, 92vw')} alt="${esc(pick(gallery[0].alt))}" fetchpriority="high" decoding="async" /></div>
  ${thumbs}
</div>
<div class="pdp__info">
  <p class="pill">${icon('spark')}${esc(catLabel)}</p>
  <h1 class="pdp__title">${esc(name)}</h1>
  <p class="pdp__price"><span id="pdpPrice">${formatPrice(first.price)}</span>${p.demo ? `<span class="tag">${t.demoPrice}</span>` : ''}</p>
  <p class="pdp__desc">${esc(pick(p.description))}</p>
  ${options}
  <div class="pdp__buy">
    <div class="qty qty--lg" role="group" aria-label="${t.pdp.qty}">
      <button type="button" id="pdpDec" aria-label="${t.pdp.qtyDec}">${icon('minus')}</button>
      <span class="qty__n" id="pdpQty" aria-live="polite">1</span>
      <button type="button" id="pdpInc" aria-label="${t.pdp.qtyInc}">${icon('plus')}</button>
    </div>
    <button class="btn btn--wine btn--grow" type="button" id="pdpAdd">${t.pdp.add}<span class="btn__ic">${icon('plus')}</span></button>
  </div>
  ${p.demo ? `<div class="demo-note demo-note--sm">${icon('info')}<p>${t.pdp.demoNote}</p></div>` : ''}
  <div class="acc">
    <details name="pdp" open><summary>${t.pdp.details}</summary><p>${t.pdp.detailsText}</p></details>
    <details name="pdp"><summary>${t.pdp.care}</summary><p>${t.pdp.careText}</p></details>
    <details name="pdp"><summary>${t.pdp.shipping}</summary><p>${t.pdp.shippingText}</p></details>
  </div>
</div>`
}

export async function initProduct(): Promise<void> {
  const grid = $('#pdpGrid')
  const crumbs = $('#pdpCrumbs')
  if (!grid || !crumbs) return
  const [cats, products] = await Promise.all([loadCategories(), catalog.products()])
  const handle = handleFromUrl()
  // Közvetlen /product.html megnyitás (azonosító nélkül): az első termék látszik, így az oldal sosem üres.
  const product = handle ? await catalog.product(handle) : (products[0] ?? null)

  if (!product) {
    document.title = `${t.pdp.notFound} · SHARIKA Jewelry`
    crumbs.innerHTML = `<a href="/">${t.pdp.home}</a><span aria-hidden="true">/</span><a href="/shop">${t.pdp.shop}</a>`
    grid.innerHTML = notFound()
    return
  }

  const name = pick(product.title)
  const catLabel = pick(cats.find((c) => c.id === product.category)?.title ?? { hu: '' })
  document.title = `${name} · SHARIKA Jewelry`
  crumbs.innerHTML = `<a href="/">${t.pdp.home}</a><span aria-hidden="true">/</span><a href="/shop">${t.pdp.shop}</a><span aria-hidden="true">/</span><a href="/shop?kategoria=${esc(product.category)}">${esc(catLabel)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(name)}</span>`
  grid.innerHTML = pdpHTML(product, catLabel)

  // Galéria
  const main = $<HTMLImageElement>('#pdpImg')
  $$<HTMLButtonElement>('.pdp__thumbs button').forEach((b) =>
    b.addEventListener('click', () => {
      const g = product.images[Number(b.dataset.i)]
      if (!g || !main) return
      main.src = g.src
      if (g.srcset) main.srcset = g.srcset
      main.width = g.width
      main.height = g.height
      main.alt = pick(g.alt)
      $$<HTMLButtonElement>('.pdp__thumbs button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    }),
  )

  // Variáns és darabszám
  const price = $('#pdpPrice')
  const qtyEl = $('#pdpQty')
  let qty = 1
  const selected = (): string => $<HTMLInputElement>('input[name="variant"]:checked')?.value ?? (product.variants.find((v) => v.available) ?? product.variants[0]).id
  $$<HTMLInputElement>('input[name="variant"]').forEach((r) =>
    r.addEventListener('change', () => {
      const v = product.variants.find((x) => x.id === selected())
      if (v && price) price.textContent = formatPrice(v.price)
    }),
  )
  const setQty = (n: number): void => {
    qty = Math.max(1, Math.min(MAX_QTY, n))
    if (qtyEl) qtyEl.textContent = String(qty)
  }
  $('#pdpDec')?.addEventListener('click', () => setQty(qty - 1))
  $('#pdpInc')?.addEventListener('click', () => setQty(qty + 1))
  const add = $<HTMLButtonElement>('#pdpAdd')
  if (!product.variants.some((v) => v.available) && add) {
    add.disabled = true
    add.textContent = t.pdp.unavailable
  }
  add?.addEventListener('click', () => {
    cart.add(selected(), qty)
    cartUI.open()
  })

  // Hasonló termékek
  const related = $('#related')
  const relGrid = $('#relatedGrid')
  if (related && relGrid) {
    const others = products.filter((p) => p.handle !== product.handle)
    const list = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, 4)
    if (list.length) {
      relGrid.innerHTML = list.map(productCard).join('')
      related.hidden = false
      observeReveal(related)
    }
  }
}
