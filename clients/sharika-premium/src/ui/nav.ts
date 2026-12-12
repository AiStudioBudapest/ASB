import { $, $$ } from './dom'
import { t } from '../texts'
import { lockScroll, scrollToEl, scrollToTop } from './scroll'

const root = document.documentElement
const page = document.body.dataset.page ?? 'home'

export function initNav(): void {
  const nav = $('#nav')
  const burger = $<HTMLButtonElement>('#burger')
  const mnav = $('#mnav')
  let menuOpen = false

  const setMenu = (open: boolean): void => {
    if (!burger || !mnav || open === menuOpen) return
    menuOpen = open
    root.classList.toggle('menu-open', open)
    burger.setAttribute('aria-expanded', String(open))
    burger.setAttribute('aria-label', open ? t.menuClose : t.menuOpen)
    mnav.setAttribute('aria-hidden', String(!open))
    mnav.toggleAttribute('inert', !open)
    lockScroll(open)
  }
  burger?.addEventListener('click', () => setMenu(!menuOpen))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      setMenu(false)
      burger?.focus()
    }
  })
  matchMedia('(min-width: 1000px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false)
  })

  // Görgetésre a fejléc tömör lesz
  const onScroll = (): void => {
    nav?.classList.toggle('is-stuck', window.scrollY > 8)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // Horgonylinkek (#rez vagy /#rez a nyitólapon): sima ugrás, a mobil menü bezárul
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || (e as MouseEvent).button !== 0) return
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
    if (!a || a.target === '_blank') return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || !url.hash || url.hash.length < 2) return
    const samePage = url.pathname === location.pathname || (page === 'home' && (location.pathname === '/' || location.pathname.endsWith('/index.html')) && (url.pathname === '/' || url.pathname.endsWith('/index.html')))
    if (!samePage) return
    const target = $(decodeURIComponent(url.hash))
    if (!target) return
    e.preventDefault()
    const wasOpen = menuOpen
    if (wasOpen) setMenu(false)
    window.setTimeout(() => {
      scrollToEl(target)
      history.replaceState(null, '', url.hash)
    }, wasOpen ? 380 : 0)
  })

  // Logó / „Kezdőlap” a nyitólapon: vissza a tetejére
  $$<HTMLAnchorElement>('a[href="/"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (page !== 'home' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      if (menuOpen) setMenu(false)
      scrollToTop()
      history.replaceState(null, '', '/')
    })
  })

  // Aktív menüpont
  const links = $$<HTMLAnchorElement>('.nav__links a[data-nav]')
  const setActive = (key: string): void => {
    links.forEach((l) => {
      if (l.dataset.nav === key) l.setAttribute('aria-current', 'page')
      else l.removeAttribute('aria-current')
    })
  }
  if (page === 'shop' || page === 'product') {
    setActive('shop')
  } else {
    setActive('home')
    if ('IntersectionObserver' in window) {
      const secs = ['rolunk', 'rez', 'kapcsolat'].map((id) => document.getElementById(id)).filter((s): s is HTMLElement => !!s)
      const io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) if (en.isIntersecting) setActive(en.target.id)
        },
        { rootMargin: '-42% 0px -52% 0px' },
      )
      secs.forEach((s) => io.observe(s))
      const hero = document.getElementById('top')
      if (hero) new IntersectionObserver(([en]) => { if (en?.isIntersecting) setActive('home') }, { rootMargin: '-42% 0px -52% 0px' }).observe(hero)
    }
  }
}
