const KEY = 'sharika_fav_v1'
let ids: string[] = []
try { ids = JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { ids = [] }
if (!Array.isArray(ids)) ids = []

export const isFav = (id: string): boolean => ids.includes(id)
export const favIds = (): string[] => ids.slice()

/** Kedvencek (szív a termékkártyákon): csak a böngészőben tárolt azonosítók, a bolt kosarától független. */
export function initFav(): void {
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-fav]')
    if (!b || !b.dataset.fav) return
    const id = b.dataset.fav
    ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
    try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch { /* privát mód */ }
    document.querySelectorAll<HTMLButtonElement>(`button[data-fav="${CSS.escape(id)}"]`).forEach((x) => x.setAttribute('aria-pressed', String(ids.includes(id))))
    b.classList.add('pop')
    setTimeout(() => b.classList.remove('pop'), 400)
    document.dispatchEvent(new CustomEvent('sharika:fav'))
  })
}
