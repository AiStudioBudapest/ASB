import { catalog } from '../shop/catalog'
import { t } from '../texts'
import { $ } from '../ui/dom'
import { filterButtons, loadCategories, minPrice, productCard } from '../ui/cards'
import { observeReveal } from '../ui/reveal'
import { isFav } from '../ui/fav'

/** Bolt oldal: kategóriaszűrő + rendezés. Az állapot az URL-ben él (?kategoria=gyuru&rendezes=asc), így linkelhető. */
export async function initShop(): Promise<void> {
  const grid = $('#shopGrid')
  const filter = $('#shopFilter')
  const count = $('#shopCount')
  const sort = $<HTMLSelectElement>('#shopSort')
  if (!grid || !filter || !count || !sort) return
  const [cats, products] = await Promise.all([loadCategories(), catalog.products()])

  const q = new URLSearchParams(location.search)
  const wantCat = q.get('kategoria') ?? ''
  let active = cats.some((c) => c.id === wantCat) || wantCat === 'fav' ? wantCat : 'all'
  const wantSort = q.get('rendezes') ?? ''
  let order = wantSort === 'asc' || wantSort === 'desc' ? wantSort : 'default'
  sort.value = order
  filter.innerHTML = filterButtons(cats, active)

  const render = (): void => {
    const list = (active === 'all' ? products : active === 'fav' ? products.filter((p) => isFav(p.id)) : products.filter((p) => p.category === active)).slice()
    if (order === 'asc') list.sort((a, b) => minPrice(a) - minPrice(b))
    else if (order === 'desc') list.sort((a, b) => minPrice(b) - minPrice(a))
    grid.innerHTML = list.length ? list.map(productCard).join('') : `<p class="empty">${active === 'fav' ? 'Még nincs kedvenc darabod: koppints a szívre egy terméken.' : t.shop.empty}</p>`
    count.textContent = t.shop.count(list.length)
    observeReveal(grid)
    const next = new URLSearchParams()
    if (active !== 'all') next.set('kategoria', active)
    if (order !== 'default') next.set('rendezes', order)
    history.replaceState(null, '', next.toString() ? `?${next}` : location.pathname)
  }

  filter.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-cat]')
    if (!b || !b.dataset.cat) return
    active = b.dataset.cat
    filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    render()
  })
  sort.addEventListener('change', () => {
    order = sort.value
    render()
  })
  document.addEventListener('sharika:fav', () => { if (active === 'fav') render() })
  render()
}
