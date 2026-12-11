import { catalog } from '../shop/catalog'
import { $ } from '../ui/dom'
import { filterButtons, loadCategories, productCard } from '../ui/cards'
import { observeReveal } from '../ui/reveal'

/** Nyitólap: a „Kiemelt darabok” rács kategóriaszűrővel (a bolt első 6 terméke). */
export async function initHome(): Promise<void> {
  const grid = $('#homeGrid')
  const filter = $('#homeFilter')
  if (!grid || !filter) return
  const [cats, products] = await Promise.all([loadCategories(), catalog.products()])
  let active = 'all'
  filter.innerHTML = filterButtons(cats, active)

  const render = (): void => {
    const list = (active === 'all' ? products : products.filter((p) => p.category === active)).slice(0, 6)
    grid.innerHTML = list.map(productCard).join('')
    observeReveal(grid)
  }
  filter.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-cat]')
    if (!b || !b.dataset.cat) return
    active = b.dataset.cat
    filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
    render()
  })
  render()
}
