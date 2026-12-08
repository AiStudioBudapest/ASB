import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { EVT_GL_CHUNK, EVT_GL_READY } from '../lib/seq'
import { ArchMark } from './ArchMark'

// Écran de chargement : l'arche du four se dessine au rythme du vrai chargement
// (polices → code 3D → premières images 3D), sans compteur inventé. Filet de sécurité à 8 s.

type Props = { needsGL: boolean; onDone: () => void }

const MIN_MS = 1100
const SAFETY_MS = 8000

export function Preloader({ needsGL, onDone }: Props) {
  const { t } = useLang()
  const [progress, setProgress] = useState(0.06)
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    let p = 0.06
    let finished = false
    const start = performance.now()
    const timers: number[] = []
    const bump = (v: number) => {
      if (v > p) { p = v; setProgress(v) }
    }
    const finish = () => {
      if (finished) return
      finished = true
      bump(1)
      const wait = Math.max(0, MIN_MS - (performance.now() - start))
      timers.push(window.setTimeout(() => {
        setPhase('leaving')
        doneRef.current()
        timers.push(window.setTimeout(() => setPhase('gone'), 900))
      }, wait + 280))
    }
    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    fontsReady.then(() => {
      bump(needsGL ? 0.35 : 1)
      if (!needsGL) finish()
    })
    const onChunk = () => bump(0.7)
    window.addEventListener(EVT_GL_CHUNK, onChunk)
    window.addEventListener(EVT_GL_READY, finish)
    timers.push(window.setTimeout(finish, SAFETY_MS))
    return () => {
      window.removeEventListener(EVT_GL_CHUNK, onChunk)
      window.removeEventListener(EVT_GL_READY, finish)
      timers.forEach(clearTimeout)
    }
  }, [needsGL])

  if (phase === 'gone') return null
  return (
    <div
      className={`preloader${phase === 'leaving' ? ' is-leaving' : ''}`}
      role="progressbar"
      aria-label={t.preloader}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <ArchMark className="preloader-arch" progress={progress} />
      <p className="preloader-text">{t.preloader}</p>
    </div>
  )
}
