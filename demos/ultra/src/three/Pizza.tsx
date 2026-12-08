import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { anchorBus, labelAnchors, labelFrame, pastaSeq, seq } from '../lib/seq'
import { captureMode, type Tier } from '../lib/tier'
import { Embers } from './Embers'
import { setScreenRowClip } from './clip'
import { computeLayout, mixPose, type Pose } from './layout'
import { clamp01, mulberry32 } from './noise'
import {
  doughTopY, makeBasilGeometry, makeCheeseGeometry, makeDoughGeometry, makePeelGeometry,
  makeSauceGeometry, makeShavingGeometry, scatterOnDisc,
} from './pizzaGeometry'
import { makeBasilTexture, makeDoughTextures, makeSauceTextures, makeWoodTexture } from './textures'

const TAU = Math.PI * 2
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const damp = THREE.MathUtils.damp
// Mode capture (images du niveau static) : chaque état est atteint en une image, sans amorti.
const CAPTURE = typeof window !== 'undefined' && captureMode()

// Vue éclatée, de la pâte (en bas) au sel (en haut) : hauteur, décalage (angle a, rayon r :
// chaque couche penche du côté de son étiquette, en zigzag avant/arrière), inclinaison propre
// de la couche (tx, en éventail vers le haut) et rotation sur elle-même (spin).
type Exp = { y: number; a: number; r: number; tx: number; spin: number }
const EXP: Exp[] = [
  { y: -1.3, a: 0.0, r: 0.0, tx: 0.05, spin: 0 },
  { y: -0.86, a: 2.6, r: 0.42, tx: 0.12, spin: 0.5 },
  { y: -0.42, a: 5.9, r: 0.46, tx: 0.17, spin: -0.6 },
  { y: 0.02, a: 3.5, r: 0.44, tx: 0.21, spin: 0.8 },
  { y: 0.44, a: 0.5, r: 0.5, tx: 0.25, spin: -0.7 },
  { y: 0.86, a: 2.9, r: 0.42, tx: 0.29, spin: 0.9 },
  { y: 1.25, a: 6.0, r: 0.36, tx: 0.33, spin: -0.5 },
]
// Côté de l'étiquette de chaque couche : alternance droite / gauche, de bas en haut.
export const LABEL_SIDES: (1 | -1)[] = [1, -1, 1, -1, 1, -1, 1]

type LayerPose = { x: number; y: number; z: number; rx: number; ry: number }

/**
 * Transformation d'une couche selon l'éclatement (ex) et le tourbillon (vx), tous deux 0 → 1.
 * Éclatement : la pâte descend et les couches du haut s'envolent en premier. Tourbillon : les
 * couches du bas se reposent les premières, en spirale (rayon qui gonfle puis se referme). À la
 * fin, chaque couche a fait un tour complet : tout se réaligne exactement sur la pâte.
 * `floor` = hauteur de la couche du dessous : une couche ne passe jamais sous elle (elle s'y
 * pose et se laisse porter), sinon la sauce disparaîtrait dans la pâte pendant le tourbillon.
 */
function layerPose(i: number, ex: number, vx: number, floor: number, out: LayerPose) {
  const P = EXP[i]
  const delay = i === 0 ? 0 : ((6 - i) / 6) * 0.35
  const e = easeInOut(clamp01((ex - delay) / 0.65))
  const vRaw = clamp01((vx - (i / 6) * 0.35) / 0.65)
  const v = easeInOut(vRaw)
  const k = e * (1 - v)
  const ang = P.a + TAU * (0.6 + 0.12 * i) * v
  const rad = P.r * k + (0.22 + 0.06 * i) * Math.sin(Math.PI * vRaw) * e
  out.x = Math.cos(ang) * rad
  out.z = Math.sin(ang) * rad
  out.y = Math.max(P.y * k, floor)
  out.rx = P.tx * k
  out.ry = P.spin * k + TAU * v
  return out
}

type Piece = { geo: THREE.BufferGeometry; mat: THREE.Material; cast?: boolean; receive?: boolean }

export function buildPizza(tier: Tier) {
  const lite = tier !== 'full'
  const rnd = mulberry32(2026)
  const SAUCE_R = 1.2
  const sauceTop = (r: number) => doughTopY(r) + 0.016 * Math.max(0, 1 - (r / SAUCE_R) ** 2) + 0.004

  const dough = makeDoughTextures(lite ? 1024 : 2048, lite ? 256 : 512)
  const sauce = makeSauceTextures(lite ? 256 : 512)
  const basilTex = makeBasilTexture(lite ? 96 : 160, lite ? 192 : 320)
  const wood = makeWoodTexture(lite ? 512 : 1024, lite ? 256 : 512)

  // 0. Impasto
  const doughGeo = makeDoughGeometry(lite ? 96 : 160, lite ? 48 : 80)
  const doughMat = new THREE.MeshStandardMaterial({ map: dough.map, bumpMap: dough.bump, bumpScale: 1.4, roughness: 0.88 })

  // 1. Pomodoro
  const sauceGeo = makeSauceGeometry(lite ? 26 : 44, lite ? 96 : 160)
  const sauceMat = new THREE.MeshStandardMaterial({
    map: sauce.map, bumpMap: sauce.bump, bumpScale: 0.8, roughness: 0.36, vertexColors: true,
  })

  // 2. Fior di latte
  const blobs: { x: number; z: number; y: number; size: number }[] = []
  const cheeseParts = scatterOnDisc(11, 0.9, 0.42, 41).map((p, k) => {
    const size = 0.2 + rnd() * 0.1
    const g = makeCheeseGeometry(100 + k, size, lite ? [20, 12] : [30, 18])
    const y = sauceTop(Math.hypot(p.x, p.y)) - 0.004
    g.rotateY(rnd() * TAU)
    g.translate(p.x, y, p.y)
    blobs.push({ x: p.x, z: p.y, y, size })
    return g
  })
  const cheeseGeo = mergeGeometries(cheeseParts)!
  const cheeseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 })

  // Hauteur de la surface (sauce + fromage) en un point : les ingrédients suivants s'y posent.
  const surface = (x: number, z: number) => {
    let h = sauceTop(Math.hypot(x, z))
    for (const b of blobs) {
      const d = Math.hypot(x - b.x, z - b.z) / (b.size * 1.05)
      if (d < 1) h = Math.max(h, b.y + 0.24 * b.size * Math.sqrt(1 - d * d))
    }
    return h
  }

  // 3. Parmigiano Reggiano
  const shavingSpots = scatterOnDisc(lite ? 12 : 16, 1.02, 0.2, 55)
  const parmParts = shavingSpots.map((p, k) => {
    const g = makeShavingGeometry(300 + k)
    g.rotateX((rnd() - 0.5) * 0.5)
    g.rotateZ((rnd() - 0.5) * 0.5)
    g.rotateY(rnd() * TAU)
    g.translate(p.x, surface(p.x, p.y) + 0.016, p.y)
    return g
  })
  const parmGeo = mergeGeometries(parmParts)!
  const parmMat = new THREE.MeshStandardMaterial({ color: '#efd9a0', roughness: 0.62, side: THREE.DoubleSide })

  // 4. Basilico
  const leafCenters: THREE.Vector3[] = []
  const basilParts = scatterOnDisc(6, 0.82, 0.5, 77).map((p, k) => {
    const L = 0.42 + rnd() * 0.14
    const g = makeBasilGeometry(L, 500 + k, lite ? 12 : 18, lite ? 6 : 8)
    const yaw = rnd() * TAU
    g.rotateY(yaw)
    const dx = Math.sin(yaw), dz = Math.cos(yaw)
    let h = 0
    for (let s = -0.18; s <= 0.82; s += 0.2) h = Math.max(h, surface(p.x + dx * s * L, p.y + dz * s * L))
    g.translate(p.x, h + 0.008, p.y)
    leafCenters.push(new THREE.Vector3(p.x + dx * 0.32 * L, h + 0.03, p.y + dz * 0.32 * L))
    return g
  })
  const basilGeo = mergeGeometries(basilParts)!
  const basilMat = new THREE.MeshStandardMaterial({ map: basilTex, roughness: 0.42, side: THREE.DoubleSide })

  // 5. Olio extravergine
  const oilSpots = scatterOnDisc(lite ? 22 : 32, 1.05, 0.09, 66)
  const oilParts = oilSpots.map((p) => {
    const r = 0.018 + Math.pow(rnd(), 1.8) * 0.034
    const g = new THREE.SphereGeometry(1, lite ? 10 : 14, lite ? 6 : 10)
    g.scale(r * (0.85 + rnd() * 0.4), r * 0.32, r * (0.85 + rnd() * 0.4))
    g.translate(p.x, surface(p.x, p.y) + r * 0.12, p.y)
    return g
  })
  const oilGeo = mergeGeometries(oilParts)!
  const oilMat = new THREE.MeshPhysicalMaterial({
    color: '#d9a62a', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.85,
  })

  // 6. Sale di Trapani
  const saltSpots = scatterOnDisc(lite ? 40 : 56, 1.08, 0.05, 88)
  const saltParts = saltSpots.map((p) => {
    const s = 0.014 + rnd() * 0.016
    const g = new THREE.OctahedronGeometry(1, 0)
    g.scale(s * (0.9 + rnd() * 0.6), s * 0.55, s * (0.8 + rnd() * 0.5))
    g.rotateY(rnd() * TAU)
    g.rotateX((rnd() - 0.5) * 0.6)
    g.translate(p.x, surface(p.x, p.y) + s * 0.35, p.y)
    return g
  })
  const saltGeo = mergeGeometries(saltParts)!
  const saltMat = new THREE.MeshStandardMaterial({ color: '#fbf8f2', roughness: 0.25 })

  for (const g of [...cheeseParts, ...parmParts, ...basilParts, ...oilParts, ...saltParts]) g.dispose()

  const layers: Piece[][] = [
    [{ geo: doughGeo, mat: doughMat, cast: true, receive: true }],
    [{ geo: sauceGeo, mat: sauceMat, receive: true }],
    [{ geo: cheeseGeo, mat: cheeseMat, cast: true, receive: true }],
    [{ geo: parmGeo, mat: parmMat, cast: true }],
    [{ geo: basilGeo, mat: basilMat, cast: true, receive: true }],
    [{ geo: oilGeo, mat: oilMat }],
    [{ geo: saltGeo, mat: saltMat }],
  ]

  // Point visé par chaque étiquette : la pièce la plus à l'extérieur du côté de l'étiquette,
  // dans l'orientation qu'a la couche quand elle est éclatée (légère préférence pour l'avant).
  const anchorFor = (i: number, candidates: THREE.Vector3[]) => {
    const side = LABEL_SIDES[i], th = EXP[i].spin
    const c = Math.cos(th), s = Math.sin(th)
    let best = candidates[0], bestScore = -Infinity
    for (const p of candidates) {
      const x = p.x * c + p.z * s, z = -p.x * s + p.z * c
      const score = side * x + 0.35 * z
      if (score > bestScore) { bestScore = score; best = p }
    }
    return best.clone()
  }
  const ring = (r: number, y: number) =>
    Array.from({ length: 96 }, (_, k) => new THREE.Vector3(Math.cos((k / 96) * TAU) * r, y, Math.sin((k / 96) * TAU) * r))
  const anchors = [
    anchorFor(0, ring(1.6, 0.236)),
    anchorFor(1, ring(1.02, sauceTop(1.02) + 0.004)),
    anchorFor(2, blobs.map((b) => new THREE.Vector3(b.x, b.y + 0.24 * b.size, b.z))),
    anchorFor(3, shavingSpots.map((p) => new THREE.Vector3(p.x, surface(p.x, p.y) + 0.02, p.y))),
    anchorFor(4, leafCenters),
    anchorFor(5, oilSpots.map((p) => new THREE.Vector3(p.x, surface(p.x, p.y) + 0.01, p.y))),
    anchorFor(6, saltSpots.map((p) => new THREE.Vector3(p.x, surface(p.x, p.y) + 0.012, p.y))),
  ]

  const peelGeo = makePeelGeometry()
  const peelMat = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.74 })

  // Coupe au bas du chapitre III quand il quitte l'écran (sinon le manche de la pelle, qui
  // dépasse du panneau, resterait visible par-dessus la section suivante).
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6)
  for (const layer of layers) for (const piece of layer) piece.mat.clippingPlanes = [clip]
  peelMat.clippingPlanes = [clip]

  const dispose = () => {
    for (const layer of layers) for (const p of layer) { p.geo.dispose(); p.mat.dispose() }
    peelGeo.dispose(); peelMat.dispose()
    for (const t of [dough.map, dough.bump, sauce.map, sauce.bump, basilTex, wood]) t.dispose()
  }
  return { layers, anchors, peelGeo, peelMat, clip, dispose }
}

type Props = { tier: Tier; reduced: boolean }

export function Pizza({ tier, reduced }: Props) {
  const built = useMemo(() => buildPizza(tier), [tier])
  useEffect(() => () => built.dispose(), [built])

  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  // Sur téléphone, la bande libre au-dessus du texte du chapitre I (mesurée dans la page, hors
  // défilement et animations) décide de la taille et de la place de la pizza.
  const layout = useMemo(() => {
    const copy = document.querySelector<HTMLElement>('.ch1-copy')
    const nav = document.querySelector<HTMLElement>('.nav')
    const band = copy && nav ? { top: nav.offsetHeight + 6, bottom: copy.offsetTop - 14 } : undefined
    return computeLayout(size.width / Math.max(1, size.height), size.height, band)
  }, [size.width, size.height])
  const shadows = tier === 'full'

  const root = useRef<THREE.Group>(null!)
  const tilt = useRef<THREE.Group>(null!)
  const spinAll = useRef<THREE.Group>(null!)
  const layerRefs = useRef<THREE.Group[]>([])
  const peel = useRef<THREE.Group>(null!)
  const key = useRef<THREE.DirectionalLight>(null!)
  const ember = useRef<THREE.PointLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const keyTarget = useMemo(() => new THREE.Object3D(), [])
  const emberOpacity = useRef(0)

  const S = useRef({ intro: 0, toCenter: 0, explode: 0, labels: 0, labelsOut: 0, vortex: 0, land: 0, exit: 0, px: 0, py: 0, idle: 0, time: 0 })
  const tmp = useMemo(() => ({
    pose: { x: 0, y: 0, s: 1, tilt: 0 } as Pose,
    lp: { x: 0, y: 0, z: 0, rx: 0, ry: 0 } as LayerPose,
    v: new THREE.Vector3(),
    warm: new THREE.Color('#ffc58f'),
    paper: new THREE.Color('#fff0dc'),
    red: new THREE.Color('#ffd2a0'),
    skyDark: new THREE.Color('#5a4232'),
    groundDark: new THREE.Color('#0b0705'),
    skyPaper: new THREE.Color('#fff4e2'),
    groundPaper: new THREE.Color('#cbbb9f'),
    skyRed: new THREE.Color('#ffc09a'),
    groundRed: new THREE.Color('#6e1a12'),
  }), [])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const s = S.current
    s.time += dt
    // Mouvement réduit : états nets (pas d'interpolation continue de la scène).
    const q = (v: number) => (reduced ? (v > 0.5 ? 1 : 0) : v)
    const lam = reduced || CAPTURE ? 1000 : 7
    s.intro = damp(s.intro, reduced ? 1 : seq.intro, reduced || CAPTURE ? 1000 : 4, dt)
    s.toCenter = damp(s.toCenter, q(seq.toCenter), lam, dt)
    s.explode = damp(s.explode, q(seq.explode), lam, dt)
    s.labels = damp(s.labels, q(seq.labels), lam, dt)
    s.labelsOut = damp(s.labelsOut, q(seq.labelsOut), lam, dt)
    s.vortex = damp(s.vortex, q(seq.vortex), lam, dt)
    s.land = damp(s.land, q(seq.land), lam, dt)
    s.exit = damp(s.exit, seq.exit, 12, dt)
    s.px = damp(s.px, reduced ? 0 : seq.pointerX, 3, dt)
    s.py = damp(s.py, reduced ? 0 : seq.pointerY, 3, dt)

    const it = easeOut(s.intro)
    const tc = easeInOut(clamp01(s.toCenter))
    const ld = easeInOut(clamp01(s.land))
    const exE = easeInOut(clamp01(s.explode))

    // Pose générale : chapitre I → II → III, puis la scène remonte avec la page.
    const P = mixPose(layout.ch1, layout.ch2, tc, tmp.pose)
    mixPose(P, layout.ch3, ld, P)
    const r = root.current
    r.position.set(P.x, P.y - (1 - it) * 0.35 + s.exit * layout.H, 0)
    r.scale.setScalar(P.s * (0.9 + 0.1 * it))
    // Pendant le tourbillon, la pizza se redresse vers le visiteur (sinon on la verrait de
    // profil au moment où les couches se reposent).
    const vE = easeInOut(clamp01(s.vortex))
    tilt.current.rotation.x = P.tilt + 0.22 * vE * (1 - ld) + s.py * 0.06
    tilt.current.rotation.z = -s.px * 0.05

    // Rotation lente au chapitre I, ramenée sur un tour entier pendant l'éclatement (les
    // étiquettes visent alors des pièces immobiles), puis un tour et quart pendant le tourbillon.
    if (!reduced) s.idle += dt * 0.14 * (1 - exE)
    const canon = Math.round(s.idle / TAU) * TAU
    spinAll.current.rotation.y = s.idle + (canon - s.idle) * exE + TAU * 1.25 * vE

    let floor = -Infinity
    for (let i = 0; i < 7; i++) {
      const lp = layerPose(i, s.explode, s.vortex, floor, tmp.lp)
      floor = lp.y
      const g = layerRefs.current[i]
      g.position.set(lp.x, lp.y, lp.z)
      g.rotation.set(lp.rx, lp.ry, 0)
    }

    // La pelle monte de sous l'écran à l'arrivée du chapitre III.
    const pl = easeOut(clamp01((s.land - 0.05) / 0.6))
    peel.current.visible = s.land > 0.002
    // Bas du chapitre III : suit la page exactement (valeur brute du défilement).
    setScreenRowClip(built.clip, camera, size.height, window.innerHeight * (1 - seq.exit), 'above')
    peel.current.rotation.y = CAPTURE ? -0.45 : layout.peelYaw
    peel.current.position.set(0, -2.6 * (1 - pl), 1.6 * (1 - pl))

    // Lumière : un seul projecteur chaud en haut à gauche (clair-obscur), plus doux et plus
    // neutre sur la planche crème du chapitre II ; la braise à droite vit au chapitre I.
    const paper = tc * (1 - ld)
    keyTarget.position.copy(r.position)
    key.current.position.set(r.position.x - 4.5, r.position.y + 6, 3.5)
    const lit = it * (1 - pastaSeq.light) // la pizza s'éteint quand les pâtes s'allument
    key.current.intensity = lit * (2.7 + 0.3 * paper)
    key.current.color.copy(tmp.warm).lerp(tmp.paper, paper).lerp(tmp.red, ld)
    key.current.shadow.intensity = 0.85 - 0.4 * paper
    // Lumière d'ambiance : reflet du four (I), du papier crème (II), du fond rouge (III).
    hemi.current.color.copy(tmp.skyDark).lerp(tmp.skyPaper, paper).lerp(tmp.skyRed, ld)
    hemi.current.groundColor.copy(tmp.groundDark).lerp(tmp.groundPaper, paper).lerp(tmp.groundRed, ld)
    hemi.current.intensity = lit * (0.22 + 1.0 * paper + 0.5 * ld)
    const flick = reduced ? 1 : 0.85 + 0.15 * Math.sin(s.time * 7.3) * Math.sin(s.time * 3.1 + 1.3)
    ember.current.position.set(r.position.x + 2.8 * P.s, r.position.y + 0.25, -2.2)
    ember.current.intensity = lit * flick * (30 * (1 - paper) + 4)
    emberOpacity.current = it * (1 - tc) + ld * 0.5 * (1 - s.exit)

    // Étiquettes : position à l'écran des 7 points visés et des deux colonnes de texte.
    r.updateMatrixWorld(true)
    const w = size.width, h = size.height
    for (let i = 0; i < 7; i++) {
      const v = tmp.v.copy(built.anchors[i]).applyMatrix4(layerRefs.current[i].matrixWorld).project(camera)
      const a = labelAnchors[i]
      a.x = (v.x * 0.5 + 0.5) * w
      a.y = (-v.y * 0.5 + 0.5) * h
      a.side = LABEL_SIDES[i]
      a.visible = v.z < 1
    }
    const c = tmp.v.set(r.position.x, r.position.y, 0).project(camera)
    const cx = (c.x * 0.5 + 0.5) * w
    const e = tmp.v.set(r.position.x + 2.3 * r.scale.x, r.position.y, 0).project(camera)
    const ex = (e.x * 0.5 + 0.5) * w
    labelFrame.cx = cx
    labelFrame.colR = ex + 12
    labelFrame.colL = 2 * cx - ex - 12
    labelFrame.labels = s.labels
    labelFrame.out = s.labelsOut
    labelFrame.ready = true
    anchorBus.listener?.()
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#5a4232', '#0b0705', 0]} />
      <directionalLight
        ref={key}
        target={keyTarget}
        intensity={0}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-radius={3}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={1}
        shadow-camera-far={20}
      />
      <primitive object={keyTarget} />
      <pointLight ref={ember} color="#ff6b2a" intensity={0} decay={2} />

      <group ref={root}>
        {!CAPTURE && <Embers count={tier === 'full' ? 170 : 80} opacity={emberOpacity} reduced={reduced} />}
        <group ref={tilt}>
          <group ref={peel} visible={false}>
            <mesh geometry={built.peelGeo} material={built.peelMat} receiveShadow={shadows} />
          </group>
          <group ref={spinAll}>
            {built.layers.map((pieces, i) => (
              <group key={i} ref={(g) => { if (g) layerRefs.current[i] = g }}>
                {pieces.map((p, k) => (
                  <mesh
                    key={k}
                    geometry={p.geo}
                    material={p.mat}
                    castShadow={shadows && !!p.cast}
                    receiveShadow={shadows && !!p.receive}
                  />
                ))}
              </group>
            ))}
          </group>
        </group>
      </group>
    </>
  )
}
