import Link from 'next/link'
import { href, loc, type Lang, type Dict } from '@/lib/i18n'
import { site, UNIVERSES } from '@/lib/content'
import copy from '@/content/copy.json'

export default function Footer({ lang, d }: { lang: Lang; d: Dict }) {
  const links = [['/services', d.nav.services], ['/about', d.nav.about], ['/contact', d.nav.contact]] as const
  const item = 'inline-flex min-h-[40px] max-w-full items-center hover:text-light'
  return (
    <footer className="border-t border-bone/15 bg-ink text-bone">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="min-w-0 md:col-span-6">
          <p className="d-lg">Anthony Saez</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone">{d.footer.blurb}</p>
        </div>
        <nav aria-label={d.footer.navTitle} className="min-w-0 md:col-span-3">
          <ul className="text-sm">
            {UNIVERSES.map(u => <li key={u}><Link className={item} href={href(lang, `/portfolio/${u}`)}>{loc(copy.rooms[u].name, lang)}</Link></li>)}
            {links.map(([p, t]) => <li key={p}><Link className={item} href={href(lang, p)}>{t}</Link></li>)}
          </ul>
        </nav>
        <div className="min-w-0 md:col-span-3">
          <ul className="text-sm">
            <li className="py-2 text-stone">{d.brand.location}</li>
            {site.email && <li><a className={`${item} break-all`} href={`mailto:${site.email}`}>{site.email}</a></li>}
            {site.phone && <li><a className={item} href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></li>}
            {site.instagram && <li><a className={item} href={site.instagram} rel="noopener noreferrer" target="_blank">Instagram</a></li>}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-col gap-3 border-t border-bone/15 py-6 text-xs text-stone sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Anthony Saez. {d.footer.rights}</p>
        {site.temporaryImages && <p>{d.footer.temporary}</p>}
      </div>
    </footer>
  )
}
