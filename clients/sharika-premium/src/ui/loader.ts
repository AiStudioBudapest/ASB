import { reduceMotion } from './dom'
import { lockScroll } from './scroll'

/**
 * Betöltő képernyő (logó + SHARIKA felirat + vékony csík, bordó háttéren).
 *
 * A „has-loader” osztályt a <head>-ben lévő kis szkript teszi a <html>-re, és csak akkor, ha a látogató kívülről érkezik
 * (közvetlen cím, könyvjelző, közösségi oldal). A webshop másik oldaláról lapozva nem jelenik meg újra, JS nélkül sem.
 * Itt vár, amíg a betűtípusok és az oldal képei készen vannak (de legalább MIN_MS-ig, hogy a felirat végigfusson),
 * majd elhalványul és kikerül a lapból. A Promise a kilépés kezdetén teljesül: ekkor indulhat a hero belépő animációja
 * és a „megjelenés görgetésre”, így azok nem a betöltő mögött játszódnak le.
 */
const MIN_MS = reduceMotion ? 450 : 2300 // 11/12: az első változat 1500 volt; a megrendelő kicsit lassabbat kért (a CSS animációk is ehhez igazodnak)
const MAX_MS = 6000
const LEAVE_MS = reduceMotion ? 0 : 750 // a CSS-ben a .loader opacity átmenete 0,7 s

export function initLoader(): Promise<void> {
  const root = document.documentElement
  const el = document.getElementById('loader')
  if (!el) return Promise.resolve()
  if (!root.classList.contains('has-loader')) {
    el.remove()
    return Promise.resolve()
  }

  lockScroll(true)
  // Görgetés (egérkerék) a betöltő alatt ne mozgassa a lapot (a Lenis az ablakon figyel, ezért itt megállítjuk).
  el.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      e.stopPropagation()
    },
    { passive: false },
  )

  const loaded =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
  const fonts: Promise<unknown> = document.fonts ? document.fonts.ready : Promise.resolve()
  const minDelay = new Promise<void>((resolve) => window.setTimeout(resolve, Math.max(0, MIN_MS - performance.now())))
  const maxDelay = new Promise<void>((resolve) => window.setTimeout(resolve, MAX_MS))

  return new Promise<void>((resolve) => {
    void Promise.race([Promise.all([loaded, fonts, minDelay]), maxDelay]).then(() => {
      root.classList.add('loader-leaving')
      lockScroll(false) // a görgetősáv még a betöltő takarásában tér vissza, így nincs látható ugrás
      resolve()
      window.setTimeout(() => {
        el.remove()
        root.classList.remove('has-loader', 'loader-leaving')
      }, LEAVE_MS)
    })
  })
}
