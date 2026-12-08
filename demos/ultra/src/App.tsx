import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Cursor } from './components/Cursor'
import { Footer } from './components/Footer'
import { LabelsOverlay } from './components/LabelsOverlay'
import { Nav, Rail } from './components/Nav'
import { Preloader } from './components/Preloader'
import { LangProvider, useLang } from './i18n/LangContext'
import { setActiveChapter } from './lib/chapters'
import { EVT_GL_CHUNK, EVT_INTRO, seq } from './lib/seq'
import { initSmoothScroll, stopScroll } from './lib/smoothScroll'
import { detectTier, finePointer, prefersReducedMotion } from './lib/tier'
import { Booking } from './sections/Booking'
import { Carta } from './sections/Carta'
import { Galleria } from './sections/Galleria'
import { Dove } from './sections/Dove'
import { Pasta } from './sections/Pasta'
import { Sequence } from './sections/Sequence'
import { Storia } from './sections/Storia'

gsap.registerPlugin(ScrollTrigger)

// three.js et la scène 3D arrivent dans un fichier à part : le texte s'affiche sans les attendre.
const GLStage = lazy(() =>
  import('./three/GLStage').then((m) => {
    window.dispatchEvent(new Event(EVT_GL_CHUNK))
    return m
  }),
)

function Shell() {
  const { t } = useLang()
  const [tier] = useState(detectTier)
  const [reduced] = useState(prefersReducedMotion)
  const [fine] = useState(finePointer)
  const withGL = tier !== 'static'

  useEffect(() => {
    const html = document.documentElement
    html.dataset.tier = tier
    html.classList.toggle('reduced-motion', reduced)
  }, [tier, reduced])

  useEffect(() => initSmoothScroll(), [])

  // Pas de défilement pendant le chargement.
  useEffect(() => {
    stopScroll(true)
    return () => stopScroll(false)
  }, [])

  const onLoaded = useCallback(() => {
    stopScroll(false)
    document.documentElement.classList.add('is-ready')
    gsap.to(seq, { intro: 1, duration: reduced ? 0 : 2.6, ease: 'power2.out' })
    window.dispatchEvent(new Event(EVT_INTRO))
    ScrollTrigger.refresh()
  }, [reduced])

  // Chapitre courant (rail) et couleur de la barre du haut selon le panneau qui passe dessous.
  useEffect(() => {
    setActiveChapter(1, 'light')
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]')).map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 36px',
        end: 'bottom 36px',
        onToggle: (st) => {
          if (st.isActive) setActiveChapter(Number(el.dataset.chapter), el.dataset.nav === 'dark' ? 'dark' : 'light', el.hasAttribute('data-nav-solid'))
        },
      }),
    )
    return () => triggers.forEach((tr) => tr.kill())
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Preloader needsGL={withGL} onDone={onLoaded} />
      <Nav />
      <Rail />
      {withGL && (
        <Suspense fallback={null}>
          <GLStage tier={tier} reduced={reduced} />
        </Suspense>
      )}
      {withGL && <LabelsOverlay />}
      <main id="main" tabIndex={-1}>
        <Sequence tier={tier} reduced={reduced} />
        <Storia tier={tier} reduced={reduced} />
        <Pasta tier={tier} reduced={reduced} />
        <Carta />
        <Galleria reduced={reduced} />
        <Booking />
        <Dove reduced={reduced} />
      </main>
      <Footer />
      {fine && !reduced && <Cursor />}
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  )
}
