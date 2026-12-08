import { useLang } from '../i18n/LangContext'
import type { Lang } from '../i18n/strings'
import { goToChapter } from '../lib/chapters'
import { scrollToTarget } from '../lib/smoothScroll'
import { ArchMark } from './ArchMark'

const LANGS: Lang[] = ['hu', 'en']

export function Nav() {
  const { t, lang, setLang } = useLang()
  return (
    <header className="nav">
      <a
        href="#main"
        className="brand"
        aria-label={t.homeAria}
        onClick={(e) => { e.preventDefault(); scrollToTarget(0) }}
      >
        <ArchMark className="brand-mark" />
        <span className="brand-word">Forno Nero</span>
      </a>
      <div className="nav-right">
        <div className="lang" role="group" aria-label={t.langLabel}>
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={lang === l}
              title={t.langNames[l]}
              onClick={() => setLang(l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <a className="btn btn-nav" href="#foglalas" onClick={(e) => { e.preventDefault(); goToChapter(4) }}>
          {t.book}
        </a>
      </div>
    </header>
  )
}

/** Rail des chapitres (ordinateur) : chiffres romains, le chapitre courant est souligné. */
export function Rail() {
  const { t } = useLang()
  const items = [
    { n: 1, num: t.ch1.num, name: t.ch1.name, href: '#fuoco' },
    { n: 2, num: t.ch2.num, name: t.ch2.name, href: '#tavola' },
    { n: 3, num: t.ch3.num, name: t.ch3.name, href: '#capolavoro' },
    { n: 4, num: t.booking.num, name: t.booking.name, href: '#foglalas' },
  ]
  return (
    <nav className="rail" aria-label={t.railLabel}>
      <ol>
        {items.map((it) => (
          <li key={it.n} data-n={it.n}>
            <a href={it.href} onClick={(e) => { e.preventDefault(); goToChapter(it.n) }}>
              <span className="rail-num">{it.num}</span>
              <span className="rail-name">{it.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
