import { CH } from '../lib/chapters'
import { useLang } from '../i18n/LangContext'
import { ArchMark } from './ArchMark'

// Pied de page : rappelle clairement que le restaurant est fictif et renvoie vers l'agence.
export function Footer() {
  const { t } = useLang()
  return (
    <footer className="footer" data-chapter={CH.tavolo} data-nav="light" data-nav-solid="">
      <div className="footer-brand">
        <ArchMark className="footer-mark" />
        <span className="brand-word">Forno Nero</span>
      </div>
      <div className="footer-body">
        <p className="footer-notice">{t.footer.notice}</p>
        <p className="footer-wip">{t.footer.wip}</p>
        <a className="btn btn-ghost" href="https://aistudiobudapest.com/" target="_blank" rel="noopener">
          {t.footer.agency}
        </a>
      </div>
      <p className="footer-rights">{t.footer.rights}</p>
    </footer>
  )
}
