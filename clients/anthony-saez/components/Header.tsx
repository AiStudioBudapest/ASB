'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LANGS, LANG_LABEL, href, type Lang, type Dict } from '@/lib/i18n'

const ITEMS = [['/portfolio', 'portfolio'], ['/services', 'services'], ['/services#prices', 'prices'], ['/about', 'about'], ['/contact', 'contact']] as const
/** Pages qui commencent par une photo ou une salle sombre : en-tête transparent en haut. */
const OVER_PHOTO = ['/', '/portfolio/landscapes', '/portfolio/portraits', '/portfolio/art-of-nude']

export default function Header({ lang, nav }: { lang: Lang; nav: Dict['nav'] }) {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  // chemin sans le préfixe de langue, pour changer de langue en restant sur la même page
  const rest = pathname.replace(/^\/(fr|hu)(?=\/|$)/, '').replace(/(.)\/$/, '$1') || '/'
  // l'ancre doit rester après la barre finale ajoutée par href()
  const to = (p: string) => { const [path, hash] = p.split('#'); return href(lang, path) + (hash ? `#${hash}` : '') }
  const isActive = (p: string) => !p.includes('#') && (rest === p || rest.startsWith(p + '/'))
  const solid = scrolled || !OVER_PHOTO.includes(rest)

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = '' }
  }, [open])

  const Nav = (p: { href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (p.href.includes('#') ? <a {...p} /> : <Link {...p} />)
  const langs = (cls: string) => (
    <ul className={cls} aria-label={nav.language}>
      {LANGS.map(l => (
        <li key={l}>
          <Link href={href(l, rest)} hrefLang={l} lang={l} aria-label={LANG_LABEL[l]} aria-current={l === lang ? 'true' : undefined}
            className={`label inline-flex min-h-[44px] min-w-[36px] items-center justify-center ${l === lang ? 'text-light' : 'text-stone hover:text-bone'}`}>{l}</Link>
        </li>
      ))}
    </ul>
  )

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${open ? 'bg-ink' : solid ? 'bg-ink/95 backdrop-blur-md' : 'bg-gradient-to-b from-black/60 to-transparent'}`}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href={href(lang)} className="inline-flex min-h-[44px] items-center whitespace-nowrap font-display text-[1.35rem] leading-none">Anthony Saez</Link>
        <nav aria-label={nav.primary} className="hidden items-center gap-8 lg:flex">
          {ITEMS.map(([p, k]) => (
            <Nav key={p} href={to(p)} aria-current={isActive(p) ? 'page' : undefined} className="nav-link label py-3">{nav[k]}</Nav>
          ))}
          {langs('flex items-center border-l border-bone/25 pl-4')}
        </nav>
        <button type="button" className="label -mr-3 inline-flex h-12 items-center gap-3 px-3 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(o => !o)}>
          {open ? nav.close : nav.menu}
          <span aria-hidden className="relative block h-3 w-6"><span className={`absolute left-0 top-0 h-px w-full bg-bone transition-transform ${open ? 'translate-y-[6px] rotate-45' : ''}`} /><span className={`absolute bottom-0 left-0 h-px w-full bg-bone transition-transform ${open ? '-translate-y-[5px] -rotate-45' : ''}`} /></span>
        </button>
      </div>
      <div id="mobile-menu" data-lenis-prevent hidden={!open} className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-ink lg:hidden">
        <nav aria-label={nav.primary} className="wrap flex min-h-full flex-col justify-between py-8">
          <ul>
            {([['/', 'home'], ...ITEMS] as const).map(([p, k]) => (
              <li key={p} className="border-b border-bone/15">
                <Nav href={to(p)} onClick={() => setOpen(false)} aria-current={(p === '/' ? rest === '/' : isActive(p)) ? 'page' : undefined}
                  className={`d-md block py-4 ${(p === '/' ? rest === '/' : isActive(p)) ? 'text-light' : ''}`}>{nav[k]}</Nav>
              </li>
            ))}
          </ul>
          {langs('mt-8 flex items-center gap-4')}
        </nav>
      </div>
    </header>
  )
}
