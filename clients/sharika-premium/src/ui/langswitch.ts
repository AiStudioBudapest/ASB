import { LANG, setLang, type Lang } from '../lang'
import { $$ } from './dom'

/** Nyelvváltó (HU / EN / DE) a fejlécben és a mobil menüben. */
export function initLangSwitch(): void {
  $$<HTMLButtonElement>('.langsw button[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === LANG))
    b.addEventListener('click', () => setLang(b.dataset.lang as Lang))
  })
}
