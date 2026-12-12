import { LANG } from '../lang'
import { STATIC } from './static-dict'

const ICON = /<span class="(?:btn__ic|textlink__ic)">.*?<\/svg><\/span>|<svg.*?<\/svg>|<i class="eyebrow__ic"><\/i>/g
const norm = (s: string): string => s.replace(ICON, '§').replace(/\s+/g, ' ').trim()
const ATTRS = ['alt', 'aria-label', 'title', 'placeholder'] as const

function tr(key: string): string | null {
  const e = STATIC[key]
  return e ? e[LANG === 'en' ? 0 : 1] : null
}

/** Az ikonokat (§) visszateszi a lefordított szövegbe, eredeti sorrendben. */
function withIcons(out: string, original: string): string {
  const icons = original.match(ICON) ?? []
  let i = 0
  return out.replace(/§/g, () => icons[i++] ?? '')
}

function walk(el: Element): void {
  const tag = el.tagName
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || el.closest('svg')) return
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (v) {
      const r = tr(norm(v))
      if (r) el.setAttribute(a, r)
    }
  }
  const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim())
  if (hasText) {
    const r = tr(norm(el.innerHTML))
    if (r) el.innerHTML = withIcons(r, el.innerHTML)
    return
  }
  for (const c of Array.from(el.children)) walk(c)
}

/** A HTML-be írt (statikus) szövegek fordítása; magyarnál nem csinál semmit. */
export function translateStatic(): void {
  const root = document.documentElement
  root.lang = LANG
  if (LANG === 'hu') return
  const title = tr(norm(document.title))
  if (title) document.title = title
  document.querySelectorAll<HTMLMetaElement>('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').forEach((m) => {
    const r = tr(norm(m.content))
    if (r) m.content = r
  })
  const loc = document.querySelector<HTMLMetaElement>('meta[property="og:locale"]')
  if (loc) loc.content = LANG === 'en' ? 'en_US' : 'de_DE'
  walk(document.body)
  root.classList.remove('i18n-pending')
}
