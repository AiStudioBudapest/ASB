import { useLang } from '../i18n/LangContext'
import type { Lang } from '../i18n/strings'
import { CH, goToChapter } from '../lib/chapters'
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
        <a className="btn btn-nav" href="#foglalas" onClick={(e) => { e.preventDefault(); goToChapter(CH.tavolo) }}>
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
    { n: CH.fuoco, num: t.ch1.num, name: t.ch1.name, href: '#fuoco' },
    { n: CH.tavola, num: t.ch2.num, name: t.ch2.name, href: '#tavola' },
    { n: CH.capolavoro, num: t.ch3.num, name: t.ch3.name, href: '#capolavoro' },
    { n: CH.storia, num: t.storia.num, name: t.storia.name, href: '#storia' },
    { n: CH.pasta, num: t.pasta.num, name: t.pasta.name, href: '#pasta' },
    { n: CH.carta, num: t.carta.num, name: t.carta.name, href: '#carta' },
    { n: CH.galleria, num: t.galleria.num, name: t.galleria.name, href: '#galleria' },
    { n: CH.tavolo, num: t.booking.num, name: t.booking.name, href: '#foglalas' },
    { n: CH.dove, num: t.dove.num, name: t.dove.name, href: '#dove' },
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
