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

    const finish = () => {
      if (finished) return
      finished = true
      html.classList.remove('ent-on', 'ent-leave')
      setGone(true)
    }
    const leave = () => {
      html.classList.add('ent-leave') // libère le défilement et lance l'animation de l'accueil
      el.classList.add('is-leaving')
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
    <div ref={root} className="entrance" aria-hidden="true">
      <div className="en-frame">
        <div className="en-box"><i /><i /><i /><i /></div>
        <span className="en-name">Anthony Saez</span>
      </div>
    </div>
  )
}
