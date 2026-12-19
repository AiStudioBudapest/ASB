'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Chargement d'entrée : « la mise au point ».
 * Un cadre de visée se resserre sur le nom pendant que le nom, flou, cherche sa netteté. Le verrouillage n'est pas
 * décoratif : il arrive quand la police et la première photo sont vraiment prêtes (au minimum 1,7 s, au maximum 5,2 s).
 * Réseau lent : l'objectif continue de chercher, puis verrouille. Un clic ou une touche passe l'entrée.
 *
 * Affiché une fois par session (le script de <head> dans RootShell pose la classe `ent-on` sur <html> ; `?intro` le rejoue) ;
 * jamais avec « réduire les animations » ; sans JavaScript la classe n'existe pas, la page est visible tout de suite.
 */
export default function Entrance() {
  const root = useRef<HTMLDivElement>(null)
  const fly = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    const el = root.current
    if (!el) return
    if (!html.classList.contains('ent-on')) { setGone(true); return }

    const MIN = 1700
    const MAX = 5200
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)) }
    let locked = false
    let finished = false

    el.classList.remove('is-locked', 'is-leaving')
    html.classList.remove('ent-leave')

    // Le nom glisse du viseur et se pose sur le grand nom de l'accueil (évite deux fois « Anthony Saez » à l'écran).
    let landed = false
    let flight: Animation | null = null
    let flight2: Animation | null = null
    const target = () => document.querySelector<HTMLElement>('h1.name')
    const land = () => {
      if (landed) return
      landed = true
      flight?.cancel(); flight2?.cancel()
      const h = target()
      if (h) h.style.animation = 'none' // le vrai titre apparaît net, déjà à sa place
      html.classList.remove('fly-on')
      if (fly.current) fly.current.style.display = 'none'
    }
    const startFly = () => {
      const f = fly.current, n = el.querySelector<HTMLElement>('.en-name'), h = target()
      if (!f || !n || !h) return false
      const hr = h.getBoundingClientRect()
      if (!hr.width) return false
      const nr = n.getBoundingClientRect()
      const hfs = parseFloat(getComputedStyle(h).fontSize) || 100
      const sc = (parseFloat(getComputedStyle(n).fontSize) || hfs) / hfs
      const dy = new DOMMatrix(getComputedStyle(h).transform).m42 // le titre monte de 18 px à l'arrivée : on vise sa place finale
      f.style.fontSize = hfs + 'px'
      const w = f.offsetWidth, ht = f.offsetHeight
      const from = `translate(${nr.left + (nr.width - w * sc) / 2}px, ${nr.top + (nr.height - ht * sc) / 2}px) scale(${sc})`
      const to = `translate(${hr.left}px, ${hr.top - dy}px) scale(1)`
      f.style.transform = from
      f.style.opacity = '1'
      n.style.visibility = 'hidden'
      flight = f.animate([{ transform: from }, { transform: to }], { duration: 1100, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' })
      flight.onfinish = land
      // sur écran étroit le titre passe sur deux lignes : « Saez » descend en même temps qu'il se pose
      const a = h.children[0] as HTMLElement | undefined, b = h.children[1] as HTMLElement | undefined, fb = f.children[1] as HTMLElement | undefined
      if (a && b && fb && b.getBoundingClientRect().top - a.getBoundingClientRect().top > 5) {
        const br = b.getBoundingClientRect()
        const ox = br.left - hr.left - fb.offsetLeft, oy = br.top - hr.top - fb.offsetTop
        flight2 = fb.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${ox}px, ${oy}px)` }], { duration: 1100, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' })
      }
      return true
    }
    const finish = () => {
      if (finished) return
      finished = true
      land()
      html.classList.remove('ent-on', 'ent-leave', 'fly-on')
      setGone(true)
    }
    const leave = () => {
      const flying = startFly()
      html.classList.add('ent-leave') // libère le défilement et lance l'animation de l'accueil
      el.classList.add('is-leaving')
      if (!flying) html.classList.remove('fly-on')
      later(finish, 1100)
    }
    const lock = () => {
      if (locked) return
      locked = true
      const name = el.querySelector<HTMLElement>('.en-name')
      if (name) {
        // fige le flou actuel, puis le résout en douceur (pas de saut quand l'animation s'arrête)
        const now = getComputedStyle(name).filter
        name.style.animation = 'none'
        name.style.filter = now && now !== 'none' ? now : 'blur(0px)'
        void name.offsetWidth
        name.style.transition = 'filter .34s cubic-bezier(.2,.7,.2,1)'
        name.style.filter = 'blur(0px)'
      }
      el.classList.add('is-locked')
      later(leave, 820)
    }

    // prêt = polices + première photo de l'accueil décodée (ou rien à attendre sur les autres pages)
    const img = document.querySelector<HTMLImageElement>('.hero img')
    const imgReady: Promise<unknown> = img
      ? (img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }) }))
          .then(() => img.decode().catch(() => undefined))
      : Promise.resolve()
    const fontsReady: Promise<unknown> = document.fonts ? document.fonts.ready : Promise.resolve()
    const ready = Promise.race([Promise.all([fontsReady, imgReady]), new Promise(r => later(() => r(null), MAX))])
    const minimum = new Promise(r => later(() => r(null), MIN))
    Promise.all([ready, minimum]).then(lock)

    const skip = () => lock()
    window.addEventListener('pointerdown', skip, { once: true })
    window.addEventListener('keydown', skip, { once: true })
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [])

  if (gone) return null
  return (
    <>
      <div ref={root} className="entrance" aria-hidden="true">
        <div className="en-frame">
          <div className="en-box"><i /><i /><i /><i /></div>
          <span className="en-name">Anthony Saez</span>
        </div>
      </div>
      <span ref={fly} className="name en-fly" aria-hidden="true"><span>Anthony</span> <span>Saez</span></span>
    </>
  )
}
