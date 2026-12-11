import { cart, MAX_QTY } from '../shop/cart'
import { esc, formatPrice, pick } from '../shop/format'
import { productUrl } from './cards'
import type { CartSnapshot } from '../shop/types'
import { t } from '../texts'
import { $, $$, icon } from './dom'
import { lockScroll } from './scroll'

const root = document.documentElement

/** A kosárfiók megnyitása / bezárása más modulokból (pl. a termékoldal „Kosárba” gombja). */
export const cartUI = { open: (): void => undefined, close: (): void => undefined }

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function linesHTML(snap: CartSnapshot): string {
  return `<ul class="cl">${snap.lines
    .map(({ product, variant, quantity, lineTotal }) => {
      const name = pick(product.title)
      const img = product.images[0]
      const id = esc(variant.id)
      const sizeLine = product.variants.length > 1 ? `<p class="cl__var">${t.cart.size}: ${esc(pick(variant.title))}</p>` : ''
      return `<li class="cl__item" data-line="${id}">
  <a class="cl__img" href="${productUrl(product)}" tabindex="-1" aria-hidden="true"><img src="${esc(img.src.replace('-1024', '-640'))}" width="${img.width}" height="${img.height}" alt="" loading="lazy" decoding="async" /></a>
  <div class="cl__main">
    <a class="cl__name" href="${productUrl(product)}">${esc(name)}</a>
    ${sizeLine}
    <p class="cl__unit">${formatPrice(variant.price)}</p>
    <div class="cl__row">
      <div class="qty" role="group" aria-label="${t.cart.qty}: ${esc(name)}">
        <button type="button" data-act="dec" data-id="${id}" aria-label="${esc(t.cart.dec(name))}">${icon('minus')}</button>
        <span class="qty__n" aria-live="polite">${quantity}</span>
        <button type="button" data-act="inc" data-id="${id}" aria-label="${esc(t.cart.inc(name))}"${quantity >= MAX_QTY ? ' disabled' : ''}>${icon('plus')}</button>
      </div>
      <p class="cl__total">${formatPrice(lineTotal)}</p>
    </div>
  </div>
  <button class="cl__rm" type="button" data-act="rm" data-id="${id}" aria-label="${esc(t.cart.remove(name))}">${icon('close')}</button>
</li>`
    })
    .join('')}</ul>`
}

const emptyHTML = (): string => `<div class="drawer__empty">
  <span class="drawer__bag">${icon('bag')}</span>
  <p class="drawer__empty-t">${t.cart.empty}</p>
  <p>${t.cart.emptyHint}</p>
  <a class="btn btn--wine" href="/shop">${t.cart.toShop}<span class="btn__ic">${icon('arrow')}</span></a>
</div>`

const footHTML = (snap: CartSnapshot): string => `<div class="drawer__sum"><span>${t.cart.subtotal}</span><b>${formatPrice(snap.subtotal)}</b></div>
<p class="drawer__note">${t.cart.note}</p>
<button class="btn btn--wine btn--block" type="button" data-act="checkout" disabled aria-disabled="true">${t.cart.checkout}</button>
<button class="textbtn" type="button" data-act="close">${t.cart.keepShopping}</button>`

export function initCartUI(): void {
  const drawer = $('#cart')
  const bg = $('#cartBg')
  const body = $('#cartBody')
  const foot = $('#cartFoot')
  const titleN = $('#cartTitleN')
  const count = $('#cartCount')
  const openBtn = $('#cartOpen')
  const closeBtn = $('#cartClose')
  if (!drawer || !bg || !body || !foot || !titleN || !count || !openBtn || !closeBtn) return

  let isOpen = false
  let lastFocus: HTMLElement | null = null
  let token = 0

  let prevCount = cart.count()
  const badge = (): void => {
    const n = cart.count()
    if (n > prevCount) {
      count.classList.remove('bump')
      void count.offsetWidth
      count.classList.add('bump')
    }
    prevCount = n
    count.textContent = String(n)
    count.hidden = n === 0
    titleN.textContent = n > 0 ? `(${n})` : ''
    openBtn.setAttribute('aria-label', t.cart.openN(n))
  }

  async function render(): Promise<void> {
    const mine = ++token
    const snap = await cart.snapshot()
    if (mine !== token) return
    // fókusz megőrzése a gombnyomás után újrarajzolt sorban
    const a = document.activeElement as HTMLElement | null
    const keep = a && drawer?.contains(a) && a.dataset.act && a.dataset.id ? { act: a.dataset.act, id: a.dataset.id } : null
    body!.innerHTML = snap.lines.length ? linesHTML(snap) : emptyHTML()
    foot!.innerHTML = snap.lines.length ? footHTML(snap) : ''
    foot!.hidden = snap.lines.length === 0
    if (keep) {
      const same = $$<HTMLElement>(`[data-act="${keep.act}"]`, body!).find((b) => b.dataset.id === keep.id && !(b as HTMLButtonElement).disabled)
      const fallback = $$<HTMLElement>(`[data-act="dec"]`, body!).find((b) => b.dataset.id === keep.id) ?? closeBtn
      ;(same ?? fallback)?.focus()
    }
  }

  const open = (): void => {
    if (isOpen) return
    isOpen = true
    lastFocus = document.activeElement as HTMLElement | null
    root.classList.add('cart-open')
    drawer.removeAttribute('inert')
    drawer.setAttribute('aria-hidden', 'false')
    lockScroll(true)
    void render().then(() => window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 30))
  }

  const close = (): void => {
    if (!isOpen) return
    isOpen = false
    root.classList.remove('cart-open')
    drawer.setAttribute('aria-hidden', 'true')
    drawer.setAttribute('inert', '')
    lockScroll(false)
    lastFocus?.focus({ preventScroll: true })
  }

  cartUI.open = open
  cartUI.close = close

  badge()
  cart.subscribe(() => {
    badge()
    if (isOpen) void render()
  })

  openBtn.addEventListener('click', open)
  closeBtn.addEventListener('click', close)
  bg.addEventListener('click', close)

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') {
      const f = $$<HTMLElement>(FOCUSABLE, drawer).filter((x) => x.offsetParent !== null)
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  })

  // „Kosárba” gombok bárhol az oldalon (termékkártyák)
  document.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-add]')
    if (!btn || !btn.dataset.add) return
    e.preventDefault()
    cart.add(btn.dataset.add, 1)
    open()
  })

  // Sorok módosítása a fiókban
  drawer.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-act]')
    if (!b) return
    const id = b.dataset.id ?? ''
    const line = $$<HTMLElement>('.cl__item', body).find((li) => li.dataset.line === id)
    const qty = Number(line?.querySelector('.qty__n')?.textContent ?? 1)
    if (b.dataset.act === 'inc') cart.setQty(id, qty + 1)
    else if (b.dataset.act === 'dec') cart.setQty(id, qty - 1)
    else if (b.dataset.act === 'rm') cart.remove(id)
    else if (b.dataset.act === 'close') close()
    else if (b.dataset.act === 'checkout') {
      void cart.checkout().then((r) => {
        if (r.ok && r.url) location.assign(r.url)
      })
    }
  })
}
