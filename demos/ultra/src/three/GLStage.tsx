import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { EVT_GL_READY } from '../lib/seq'
import { captureMode, type Tier } from '../lib/tier'
import { CAMERA } from './layout'
import { Pasta } from './Pasta'
import { Pizza } from './Pizza'

// Toile 3D fixe derrière le texte de la séquence d'ouverture. Chargée à part (import
// dynamique) pour que le texte s'affiche sans attendre three.js.

function ReadySignal() {
  const frames = useRef(0)
  useFrame(() => {
    if (frames.current < 3 && ++frames.current === 3) window.dispatchEvent(new Event(EVT_GL_READY))
  })
  return null
}

type Props = { tier: Tier; reduced: boolean }

export default function GLStage({ tier, reduced }: Props) {
  const full = tier === 'full'
  const capture = captureMode()
  const maxDpr = capture ? window.devicePixelRatio || 1 : full ? 2 : 1.5
  const [dpr, setDpr] = useState(() => Math.min(maxDpr, window.devicePixelRatio || 1))
  const [active, setActive] = useState(true)

  // On ne dessine que lorsque la séquence ou le chapitre des pâtes est à l'écran (rien ne
  // tourne pendant la lecture du reste de la page).
  useEffect(() => {
    const targets = ['sequence', 'pasta'].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!targets.length) return
    const visible = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)))
      setActive(visible.size > 0)
    }, { rootMargin: '10% 0px 10% 0px' })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])

  return (
    <div className="gl-stage" aria-hidden="true">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={dpr}
        shadows={full ? 'percentage' : false}
        gl={{ antialias: full, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
        camera={{ fov: CAMERA.fov, position: [0, CAMERA.y, CAMERA.z], near: 0.1, far: 40 }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          gl.localClippingEnabled = true // bords des sections (voir clip.ts)
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          camera.lookAt(0, 0, 0)
        }}
      >
        {!capture && (
          <PerformanceMonitor
            onDecline={() => setDpr((d) => Math.max(1, d - 0.5))}
            onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
            flipflops={3}
            onFallback={() => setDpr(1)}
          />
        )}
        <Environment frames={1} resolution={full ? 256 : 128} environmentIntensity={0.55}>
          <Lightformer form="rect" intensity={2.4} color="#ffd2a1" position={[-4, 5, 3]} scale={[5, 2.5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color="#ff7a33" position={[4.5, 0.5, -3]} scale={[3, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="circle" intensity={0.6} color="#fff3e0" position={[0, 6, 0]} scale={3} target={[0, 0, 0]} />
        </Environment>
        <Pizza tier={tier} reduced={reduced} />
        <Pasta tier={tier} reduced={reduced} />
        <ReadySignal />
      </Canvas>
    </div>
  )
}
