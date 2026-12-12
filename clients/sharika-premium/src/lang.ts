// Nyelvválasztás: magyar (alapértelmezett), angol, német. A választás a localStorage-ban él (sharika_lang);
// új látogató mindig magyarul indul. Váltáskor az oldal újratöltődik (a betöltő képernyő ilyenkor nem jelenik meg újra).
export type Lang = 'hu' | 'en' | 'de'
export const LANGS: readonly Lang[] = ['hu', 'en', 'de']
export const LANG_KEY = 'sharika_lang'

function read(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v === 'en' || v === 'de' || v === 'hu') return v
  } catch { /* privát mód */ }
  return 'hu'
}

export const LANG: Lang = read()

export function setLang(l: Lang): void {
  if (l === LANG) return
  try {
    localStorage.setItem(LANG_KEY, l)
    sessionStorage.setItem('sharika_noloader', '1')
  } catch { /* privát mód */ }
  location.reload()
}
