import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EVT_INTRO, PASTA_COUNT, pastaSeq, seq } from '../lib/seq'
import { captureMode, type Tier } from '../lib/tier'
import { setScreenRowClip } from './clip'
import { CAMERA } from './layout'
import { clamp01, smoothstep } from './noise'
import { makeOrecchietteGeometry, makeRavioliGeometry, makeRigatoniGeometry, makeTagliatelleGeometry } from './pastaGeometry'
import { makePastaTextures, type PastaKind } from './textures'

// Les 4 pâtes fraîches, dessinées dans la toile fixe de la page : chacune suit sa diapositive
// (même déplacement que le texte), tourne avec le défilement et s'incline vers la souris.
// Construites pendant les temps morts après le chargement (géométries et textures en code).

type Spec = {
  kind: PastaKind
  build: () => THREE.BufferGeometry
  rot: [number, number, number] // orientation de présentation
  size: number                  // diamètre apparent de la géométrie (unités du monde)
  double?: boolean
}

const SPECS: Spec[] = [
  { kind: 'egg', build: () => makeTagliatelleGeometry(), rot: [0.62, 0, 0.08], size: 2.0, double: true },
  { kind: 'ravioli', build: () => makeRavioliGeometry(), rot: [0.72, Math.PI / 4, 0], size: 2.3 },
  { kind: 'semolina', build: () => makeOrecchietteGeometry(), rot: [1.0, 0, 0.12], size: 2.3 },
  // Rigatoni couché en diagonale ; il roule sur lui-même (axe du tube) pour montrer ses cannelures.
  { kind: 'semolina', build: () => makeRigatoniGeometry(), rot: [0.25, 0, 1.0], size: 2.3 },
]

type Built = { geo: THREE.BufferGeometry; mat: THREE.Material }

const CAPTURE = typeof window !== 'undefined' && captureMode()

function onIdle(fn: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1200 })
  else window.setTimeout(fn, 60)
}

export function Pasta({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const { size, camera } = useThree()
  // Coupe au bord haut de la section pendant son entrée (rien ne déborde sur le chapitre III).
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6), [])
  const [built, setBuilt] = useState<Built[]>([])
  const group = useRef<THREE.Group>(null!)
  const items = useRef<(THREE.Group | null)[]>([])
  const key = useRef<THREE.DirectionalLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const rim = useRef<THREE.PointLight>(null!)
  const S = useRef({ idle: 0, px: 0, py: 0 })

  // Une pâte par temps mort, après l'entrée de l'accueil (rien ne ralentit le chargement).
  useEffect(() => {
    let cancelled = false
    const texSize = tier === 'full' ? 384 : 256
    const cache = new Map<PastaKind, ReturnType<typeof makePastaTextures>>()
    const out: Built[] = []
    const step = (i: number) => {
      if (cancelled || i >= SPECS.length) return
      const sp = SPECS[i]
      if (!cache.has(sp.kind)) cache.set(sp.kind, makePastaTextures(sp.kind, texSize, 81 + i))
      const tex = cache.get(sp.kind)!
      const params = {
        map: tex.map, bumpMap: tex.bump, bumpScale: sp.kind === 'semolina' ? 2.2 : 1.5,
        roughness: sp.kind === 'semolina' ? 0.72 : 0.6,
        side: sp.double ? THREE.DoubleSide : THREE.FrontSide,
      }
      const mat = tier === 'full'
        ? new THREE.MeshPhysicalMaterial({ ...params, sheen: 0.6, sheenColor: new THREE.Color('#fff2d8'), sheenRoughness: 0.85 })
        : new THREE.MeshStandardMaterial(params)
      mat.clippingPlanes = [clip]
      out.push({ geo: sp.build(), mat })
      if (out.length === SPECS.length) setBuilt(out.slice())
      else onIdle(() => step(i + 1))
    }
    const start = () => onIdle(() => step(0))
    if (seq.intro > 0 || CAPTURE) start()
    else window.addEventListener(EVT_INTRO, start, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener(EVT_INTRO, start)
      out.forEach((b) => { b.geo.dispose(); b.mat.dispose() })
      cache.forEach((t) => { t.map.dispose(); t.bump.dispose() })
    }
  }, [tier, clip])

  // Place et taille selon la forme de l'écran : à droite du texte sur ordinateur ; sur
  // téléphone, dans la bande libre entre le titre et le texte (mesurée dans la page).
  const layout = useMemo(() => {
    const H = 2 * CAMERA.z * Math.tan((CAMERA.fov * Math.PI) / 360)
    const aspect = size.width / Math.max(1, size.height)
    const W = H * aspect
    const wpp = H / Math.max(1, size.height) // unités du monde par pixel
    const land = smoothstep(0.85, 1.25, aspect)
    let x = land * W * 0.21
    let y = -0.05
    let target = Math.min(W * 0.36, H * 0.6)
    if (land < 0.5) {
      x = 0
      target = Math.min(W * 0.8, H * 0.36)
      const head = document.querySelector<HTMLElement>('.pasta-head')
      const copies = Array.from(document.querySelectorAll<HTMLElement>('.pasta-copy'))
      if (head && copies.length) {
        const top = head.offsetTop + head.offsetHeight + 10
        const bottom = Math.min(...copies.map((c) => c.offsetTop)) - 10
        if (bottom - top > 60) {
          y = (size.height / 2 - (top + bottom) / 2) * wpp
          target = Math.min(target, (bottom - top) * wpp * 0.95)
        }
      }
    }
    // Déplacement vertical de la page pendant l'entrée et la sortie de la section.
    const travel = window.innerHeight * wpp
    return { W, H, x, y, target, travel }
  }, [size.width, size.height])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const s = S.current
    const enter = clamp01(pastaSeq.enter), leave = clamp01(pastaSeq.leave)
    const active = enter > 0.001 && leave < 0.999
    const light = clamp01(enter * 1.6) * clamp01((1 - leave) * 1.6)
    pastaSeq.light = active ? light : 0
    const g = group.current
    g.visible = active && built.length === SPECS.length
    key.current.intensity = 3.0 * pastaSeq.light
    hemi.current.intensity = 0.65 * pastaSeq.light
    rim.current.intensity = 22 * pastaSeq.light
    if (!g.visible) return
    setScreenRowClip(clip, camera, size.height, window.innerHeight * (1 - enter), 'below')

    const N = PASTA_COUNT - 1
    const p = reduced ? Math.round(pastaSeq.p * N) / N : pastaSeq.p
    const { W } = layout
    // Même mouvement que la page : la section monte (entrée), défile à l'horizontale (épinglée),
    // puis remonte (sortie).
    g.position.set(-p * N * W, -(1 - enter) * layout.travel + leave * layout.travel, 0)
    if (!reduced) s.idle += dt * 0.18
    const k = 1 - Math.exp(-3 * dt)
    s.px += ((reduced ? 0 : seq.pointerX) - s.px) * k
    s.py += ((reduced ? 0 : seq.pointerY) - s.py) * k
    for (let i = 0; i < SPECS.length; i++) {
      const it = items.current[i]
      if (!it) continue
      const off = p * N - i // 0 quand la diapositive est au centre
      it.visible = Math.abs(off) < 1.15
      if (!it.visible) continue
      const sp = SPECS[i]
      const sc = layout.target / sp.size
      it.scale.setScalar(sc)
      it.position.set(i * W + layout.x, layout.y, 0)
      // Présentation (inclinaison + souris) sur le groupe ; rotation propre sur son axe dessous.
      it.rotation.set(sp.rot[0] + s.py * 0.18, sp.rot[1], sp.rot[2] - s.px * 0.14)
      const spinG = it.children[0]
      if (spinG) spinG.rotation.y = reduced ? 0 : s.idle + off * 1.1
    }
    key.current.position.set(layout.x - 4.5, layout.y + 6, 4)
    key.current.target.position.set(layout.x, layout.y, 0)
    key.current.target.updateMatrixWorld()
    rim.current.position.set(layout.x + 2.6, layout.y + 0.6, -2.4)
  })

  return (
    <>
      <directionalLight ref={key} color="#ffd9ad" intensity={0} />
      <hemisphereLight ref={hemi} args={['#7a5434', '#140d09', 0]} />
      <pointLight ref={rim} color="#ff7a33" intensity={0} decay={2} />
      <group ref={group} visible={false}>
        {built.length === SPECS.length && built.map((b, i) => (
          <group key={i} ref={(el) => { items.current[i] = el }}>
            <group>
              <mesh geometry={b.geo} material={b.mat} />
            </group>
          </group>
        ))}
      </group>
    </>
  )
}
