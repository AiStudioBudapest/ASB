import * as THREE from 'three'
import { fbm3, makeNoise3D, mulberry32, smoothstep, clamp01 } from '../three/noise'
import { buildPizza } from '../three/Pizza'

// Les trois natures mortes de « La storia » : La brace (le four), La farina (la fontaine de
// farine et les jaunes d'œufs), Il tempo (les pâtons qui lèvent). Unité : 1 = 10 cm.
// Chaque fonction construit la scène et renvoie caméra, lumières et réglages de rendu.

export type StillSpec = {
  camera: { fov: number; pos: [number, number, number]; target: [number, number, number]; aperture: number }
  lights: { light: THREE.Light; jitter: number }[]
  background: string
  exposure?: number
  envIntensity?: number
  vignette?: number
  grain?: number
  onFrame?: (i: number, n: number) => void
}

type RGB = [number, number, number]
const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const lerp3 = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
function tex(c: HTMLCanvasElement, color: boolean, repeat = false) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// ---------------------------------------------------------------------------------------
// Planche en bois sombre, farinée par endroits (taches en coordonnées du monde, plan XZ).

type Spot = { x: number; z: number; r: number; a: number }

function makeBoard(scene: THREE.Scene, seed: number, spots: Spot[], dust: number, size: [number, number] = [7, 5]) {
  const [BW, BD] = size
  const w = 2048, h = Math.round((2048 * BD) / BW)
  const n3 = makeNoise3D(seed)
  const cC = canvas(w, h), rC = canvas(w, h), bC = canvas(w, h)
  const cx = cC.getContext('2d')!, rx = rC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, h), ri = rx.createImageData(w, h), bi = bx.createImageData(w, h)
  const dark = hex('#140b06'), mid = hex('#26170d'), light = hex('#3b2515'), flour = hex('#ddd5c6')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / w, v = j / h
      const x = -BW / 2 + BW * u, z = -BD / 2 + BD * v
      const warp = fbm3(n3, x * 0.35, z * 1.6, 0.3, 3) * 1.8
      const band = Math.sin((z * 22 + warp * 5 + n3(x * 0.9, z * 9, 2) * 0.6) * Math.PI) * 0.5 + 0.5
      const streak = n3(x * 4, z * 70, 4.2)
      const broad = fbm3(n3, x * 0.5, z * 0.7, 7.1, 3)
      let col = lerp3(mid, dark, smoothstep(0.35, 1, band) * 0.7)
      col = lerp3(col, light, smoothstep(0.05, 0.6, broad) * 0.35)
      const shade = 1 + streak * 0.14
      col = [col[0] * shade, col[1] * shade, col[2] * shade]
      let f = 0
      for (const s of spots) {
        const d = Math.hypot(x - s.x, z - s.z) / s.r + fbm3(n3, x * 2.2, z * 2.2, s.x * 3.1, 3) * 0.45
        f = Math.max(f, s.a * (1 - smoothstep(0.25, 1, d)))
      }
      const patchy = 0.55 + 0.45 * smoothstep(-0.3, 0.4, fbm3(n3, x * 6, z * 6, 3.3, 3))
      const dn = n3(x * 140, z * 140, 9.7)
      const speck = dn > 0.5 ? Math.min(1, (dn - 0.5) * 5) : 0
      f = clamp01(f * patchy + speck * dust * (0.4 + f))
      col = lerp3(col, flour, f)
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const rough = (0.52 + 0.42 * f + streak * 0.05) * 255
      ri.data[k] = rough; ri.data[k + 1] = rough; ri.data[k + 2] = rough; ri.data[k + 3] = 255
      const b = (0.5 + band * 0.06 + streak * 0.07 + f * 0.12) * 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); rx.putImageData(ri, 0, 0); bx.putImageData(bi, 0, 0)
  // Traces de couteau : rayures fines, plus sombres dans la couleur, creuses dans le relief.
  const rnd = mulberry32(seed * 13 + 5)
  for (let s = 0; s < 260; s++) {
    const x0 = rnd() * w, y0 = rnd() * h, len = 30 + rnd() * 170, a = (rnd() - 0.5) * 2.4
    const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len
    cx.strokeStyle = `rgba(10,5,2,${0.18 + rnd() * 0.2})`
    cx.lineWidth = 0.6 + rnd() * 0.9
    cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke()
    bx.strokeStyle = 'rgba(60,60,60,0.6)'
    bx.lineWidth = 0.8 + rnd()
    bx.beginPath(); bx.moveTo(x0, y0); bx.lineTo(x1, y1); bx.stroke()
  }
  const top = new THREE.PlaneGeometry(BW, BD)
  top.rotateX(-Math.PI / 2)
  // Le plan tourné : v = 0 à l'avant (z = +BD/2). Canvas : ligne 0 = arrière (flipY).
  const mat = new THREE.MeshStandardMaterial({
    map: tex(cC, true), roughnessMap: tex(rC, false), bumpMap: tex(bC, false), bumpScale: 1.2, roughness: 1,
  })
  const board = new THREE.Mesh(top, mat)
  board.receiveShadow = true
  scene.add(board)
  const side = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.4, BD), new THREE.MeshStandardMaterial({ color: '#160d07', roughness: 0.8 }))
  side.position.y = -0.2005
  side.receiveShadow = true
  scene.add(side)
  return board
}

// ---------------------------------------------------------------------------------------
// Il tempo : pâtons ronds qui ont levé, voile de farine sur le dessus.

function doughBallTextures(seed: number) {
  const w = 1024, h = 512
  const n3 = makeNoise3D(seed)
  const cC = canvas(w, h), bC = canvas(w, h)
  const cx = cC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, h), bi = bx.createImageData(w, h)
  const base = hex('#dcc499'), warm = hex('#cfae7c'), flour = hex('#efe9dd')
  for (let j = 0; j < h; j++) {
    const th = (j / h) * Math.PI
    for (let i = 0; i < w; i++) {
      const ph = (i / w) * Math.PI * 2
      const dx = -Math.cos(ph) * Math.sin(th), dy = Math.cos(th), dz = Math.sin(ph) * Math.sin(th)
      let col = lerp3(base, warm, smoothstep(-0.2, 0.6, fbm3(n3, dx * 2, dy * 2, dz * 2, 3)) * 0.45)
      const top = smoothstep(-0.15, 0.75, dy + fbm3(n3, dx * 3, dy * 3, dz * 3 + 4, 3) * 0.45)
      const patch = smoothstep(-0.25, 0.35, fbm3(n3, dx * 6, dy * 6, dz * 6 + 9, 3))
      const sn = n3(dx * 95, dy * 95, dz * 95)
      const speck = sn > 0.45 ? Math.min(1, (sn - 0.45) * 4) : 0
      const f = clamp01(top * (0.12 + 0.5 * patch) + speck * top * 0.7)
      col = lerp3(col, flour, f)
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      // Petites bulles de fermentation sous la peau + grain de farine.
      const bub = smoothstep(0.5, 0.72, n3(dx * 16, dy * 16, dz * 16 + 2.5))
      const fine = n3(dx * 140, dy * 140, dz * 140) * 0.06
      const b = (0.5 + bub * 0.22 + fine + speck * 0.12) * 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  return { map: tex(cC, true), bump: tex(bC, false) }
}

function smin(a: number, b: number, k: number) {
  const hh = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - (hh * hh * k) / 4
}

function makeDoughBallGeometry(seed: number, r: number) {
  const g = new THREE.SphereGeometry(r, 160, 110)
  const n3 = makeNoise3D(seed)
  const pos = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  // Profil en dôme : le pâton s'est affaissé en levant, il est le plus large tout en bas.
  const floor = -0.06 * r
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const d = v.clone().normalize()
    const rr = r * (1 + 0.04 * fbm3(n3, d.x * 1.4, d.y * 1.4, d.z * 1.4, 2))
    const x = d.x * rr, z = d.z * rr
    const y = d.y > 0 ? d.y * rr * 0.6 : -smin(-d.y * rr * 0.08, -floor, 0.03 * r)
    pos.setXYZ(i, x, y - floor, z)
  }
  g.computeVertexNormals()
  return g
}

function scenePanetti(scene: THREE.Scene): StillSpec {
  makeBoard(scene, 17, [
    { x: 0.6, z: 1.3, r: 1.1, a: 0.32 },
    { x: -1.3, z: 0.2, r: 0.9, a: 0.25 },
    { x: 1.9, z: -0.6, r: 0.7, a: 0.25 },
  ], 0.35)
  const balls: [number, number, number, number][] = [
    // x, z, rayon, graine : deux rangs, comme sur une plaque de pousse
    [0.45, 0.75, 0.5, 3],
    [-0.8, 0.35, 0.52, 5],
    [1.55, -0.55, 0.5, 8],
    [0.25, -0.75, 0.51, 11],
    [-1.05, -1.1, 0.5, 14],
  ]
  balls.forEach(([x, z, r, s], k) => {
    const { map, bump } = doughBallTextures(40 + s)
    const mat = new THREE.MeshPhysicalMaterial({
      map, bumpMap: bump, bumpScale: 0.9, roughness: 0.48,
      sheen: 0.25, sheenRoughness: 0.45, sheenColor: new THREE.Color('#fff0d8'),
    })
    const m = new THREE.Mesh(makeDoughBallGeometry(s, r), mat)
    m.position.set(x, 0, z)
    m.rotation.y = k * 1.7
    m.castShadow = m.receiveShadow = true
    scene.add(m)
  })
  const key = new THREE.SpotLight('#ffcf9a', 340, 0, 0.3, 0.95, 2)
  key.position.set(-3.6, 5.2, -2.4)
  key.target.position.set(0.3, 0, 0.3)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  scene.add(key, key.target)
  const fill = new THREE.PointLight('#a8714a', 2.2, 0, 2)
  fill.position.set(2.8, 1.3, 4.2)
  scene.add(fill)
  return {
    camera: { fov: 32, pos: [-0.7, 3.9, 6.0], target: [0.25, 0.05, 0.05], aperture: 0.08 },
    lights: [{ light: key, jitter: 0.45 }, { light: fill, jitter: 0.3 }],
    background: '#050302', exposure: 1.0, envIntensity: 0.1, vignette: 0.6, grain: 7,
  }
}

// ---------------------------------------------------------------------------------------
// La farina : fontaine de farine, jaunes d'œufs dans le blanc, coquille cassée.

function flourTextures(seed: number) {
  const w = 1024
  const n3 = makeNoise3D(seed)
  const cC = canvas(w, w), bC = canvas(w, w)
  const cx = cC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, w), bi = bx.createImageData(w, w)
  const a = hex('#d9d3c7'), b2 = hex('#c9bfae')
  for (let j = 0; j < w; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / w, v = j / w
      const t = fbm3(n3, u * 9, v * 9, 1.7, 3)
      const col = lerp3(a, b2, smoothstep(-0.2, 0.6, t) * 0.6)
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const g = (0.5 + n3(u * 260, v * 260, 3.1) * 0.25 + n3(u * 70, v * 70, 5.3) * 0.15) * 255
      bi.data[k] = g; bi.data[k + 1] = g; bi.data[k + 2] = g; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  return { map: tex(cC, true), bump: tex(bC, false) }
}

const MOUND = { R: 1.5, H: 0.44, RC: 0.72, FLOOR: 0.025 }

function flourHeight(n3: (x: number, y: number, z: number) => number, x: number, z: number) {
  const ang = Math.atan2(z, x)
  const wob = 1 + 0.09 * n3(Math.cos(ang) * 1.3, Math.sin(ang) * 1.3, 0.4) + 0.04 * n3(Math.cos(ang) * 4, Math.sin(ang) * 4, 1.9)
  const r = Math.hypot(x, z) / wob
  const { R, H, RC, FLOOR } = MOUND
  const mound = r < R ? H * Math.pow(1 - (r / R) ** 2, 1.35) : 0
  const rc = RC * (1 + 0.06 * n3(Math.cos(ang) * 2.2, Math.sin(ang) * 2.2, 3.3))
  // Cratère : fond plat, parois raides qui remontent jusqu'au bord du tas.
  const wall = smoothstep(rc * 0.62, rc * 1.12, r)
  const crater = r < rc * 1.12 ? FLOOR + (mound - FLOOR) * wall * wall * (3 - 2 * wall) : mound
  // Lèvre un peu bourrelée, petites coulées sur les pentes, grain.
  const lip = 0.035 * Math.exp(-(((r - rc * 1.14) / 0.1) ** 2))
  const rill = 0.018 * Math.max(0, n3(ang * 3.2, r * 2, 6.1)) * smoothstep(rc, R * 0.9, r)
  const grain = 0.005 * fbm3(n3, x * 14, z * 14, 2.2, 3) + 0.003 * n3(x * 40, z * 40, 8.8)
  const hgt = Math.max(crater, 0) + lip * (r < R ? 1 : 0) + rill + grain * smoothstep(R * 1.4, R * 0.6, r)
  return r < R ? hgt : -0.01
}

function makeYolk(r: number, seed: number) {
  const g = new THREE.SphereGeometry(r, 96, 64)
  const n3 = makeNoise3D(seed)
  const pos = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const d = v.clone().normalize()
    const k = 1 + 0.025 * n3(d.x * 2, d.y * 2, d.z * 2)
    pos.setXYZ(i, v.x * k, v.y * 0.68 * k, v.z * k)
  }
  g.computeVertexNormals()
  return g
}

function makeShell(r: number, seed: number) {
  const SEG = 96, ROWS = 40
  const g = new THREE.SphereGeometry(r, SEG, ROWS, 0, Math.PI * 2, 0, Math.PI * 0.58)
  const rnd = mulberry32(seed)
  const pos = g.attributes.position as THREE.BufferAttribute
  // Bord cassé : la dernière rangée remonte en dents irrégulières.
  const teeth = Array.from({ length: SEG + 1 }, () => rnd())
  for (let iy = ROWS - 3; iy <= ROWS; iy++) {
    for (let ix = 0; ix <= SEG; ix++) {
      const i = iy * (SEG + 1) + ix
      const t = (iy - (ROWS - 3)) / 3
      const tooth = (teeth[ix % SEG] * 0.6 + teeth[(ix + 1) % SEG] * 0.4) * 0.22 * r * t
      const y = pos.getY(i) + tooth
      const k = Math.sqrt(Math.max(0, r * r - y * y)) / Math.max(1e-6, Math.hypot(pos.getX(i), pos.getZ(i)))
      pos.setXYZ(i, pos.getX(i) * k, y, pos.getZ(i) * k)
    }
  }
  g.scale(1, 1.28, 1)
  g.computeVertexNormals()
  return g
}

function sceneFontana(scene: THREE.Scene): StillSpec {
  makeBoard(scene, 23, [
    { x: 0, z: 0, r: 1.95, a: 0.97 },
    { x: 0.4, z: 0.3, r: 2.6, a: 0.45 },
    { x: 1.9, z: 1.2, r: 0.7, a: 0.35 },
    { x: -2.2, z: 0.9, r: 0.6, a: 0.3 },
  ], 0.65)
  const n3 = makeNoise3D(5)
  const geo = new THREE.PlaneGeometry(4.6, 4.6, 360, 360)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) pos.setY(i, flourHeight(n3, pos.getX(i), pos.getZ(i)))
  geo.computeVertexNormals()
  const ft = flourTextures(9)
  ft.map.repeat.set(1, 1)
  const flour = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ft.map, bumpMap: ft.bump, bumpScale: 1.6, roughness: 0.96 }))
  flour.castShadow = flour.receiveShadow = true
  scene.add(flour)

  // Blanc d'œuf : surface liquide plate au fond du cratère (la farine cache ses bords).
  const whiteY = MOUND.FLOOR + 0.05
  const white = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 96).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({
      color: '#fffaf0', roughness: 0.06, transmission: 1, thickness: 0.08, ior: 1.36,
      attenuationColor: new THREE.Color('#ecdcb4'), attenuationDistance: 0.07, clearcoat: 1, clearcoatRoughness: 0.03,
    }),
  )
  white.position.y = whiteY
  white.receiveShadow = true
  scene.add(white)
  const yolkMat = new THREE.MeshPhysicalMaterial({
    color: '#f39410', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06,
    emissive: new THREE.Color('#8a3000'), emissiveIntensity: 0.18,
  })
  const yolks: [number, number, number][] = [[-0.2, 0.1, 1], [0.17, -0.12, 2], [0.1, 0.27, 3], [-0.12, -0.24, 4]]
  yolks.forEach(([x, z, s]) => {
    const y = new THREE.Mesh(makeYolk(0.145, s), yolkMat)
    y.position.set(x, whiteY + 0.03, z)
    y.castShadow = y.receiveShadow = true
    scene.add(y)
  })
  // Coquilles cassées sur la planche, à droite.
  const shellMat = new THREE.MeshStandardMaterial({ color: '#e7cfac', roughness: 0.55, side: THREE.DoubleSide })
  const s1 = new THREE.Mesh(makeShell(0.22, 4), shellMat)
  s1.rotation.set(0.25, 0.4, Math.PI / 2 + 0.35)
  s1.position.set(1.45, 0.2, 1.45)
  const s2 = new THREE.Mesh(makeShell(0.22, 9), shellMat)
  s2.rotation.set(Math.PI - 0.15, 0.2, 0.1)
  s2.position.set(1.85, 0.27, 0.95)
  for (const s of [s1, s2]) { s.castShadow = s.receiveShadow = true; scene.add(s) }

  const key = new THREE.SpotLight('#ffd3a3', 300, 0, 0.3, 0.95, 2)
  key.position.set(-3.4, 5.6, -2.2)
  key.target.position.set(0.3, 0, 0.3)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  scene.add(key, key.target)
  const fill = new THREE.PointLight('#9c6a46', 2.4, 0, 2)
  fill.position.set(3, 1.6, 4)
  scene.add(fill)
  return {
    camera: { fov: 32, pos: [0.6, 5.6, 7.0], target: [0.3, 0.1, 0.35], aperture: 0.08 },
    lights: [{ light: key, jitter: 0.45 }, { light: fill, jitter: 0.3 }],
    background: '#050302', exposure: 1.0, envIntensity: 0.12, vignette: 0.6, grain: 7,
  }
}

// ---------------------------------------------------------------------------------------
// La brace : la bouche du four, noircie par la fumée, le feu au fond à gauche.

type Soot = (x: number, y: number) => number

/** Briques en appareil courant (2,5 × 0,65), joints, suie. Coordonnées du canvas → monde. */
function brickCanvas(w: number, h: number, x0: number, y1: number, sx: number, sy: number, seed: number, soot: Soot, arch?: (x: number, y: number) => number) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const tones = Array.from({ length: 512 }, () => rnd())
  const c = canvas(w, h), b = canvas(w, h)
  const cx = c.getContext('2d')!, bx = b.getContext('2d')!
  const ci = cx.createImageData(w, h), bi = bx.createImageData(w, h)
  const red = hex('#6b3322'), brown = hex('#4a2618'), pale = hex('#8a5038'), mortar = hex('#4b443c'), black = hex('#0d0907')
  const BL = 2.5, BH = 0.65, J = 0.09
  for (let j = 0; j < h; j++) {
    const y = y1 - (j / h) * sy
    for (let i = 0; i < w; i++) {
      const x = x0 + (i / w) * sx
      let id: number, ju: number, jv: number
      const ring = arch ? arch(x, y) : -1
      if (ring >= 0) {
        // Claveaux de l'arc : briques rayonnantes (ring = angle normalisé 0..1 × nombre).
        id = Math.floor(ring) + 300
        ju = Math.min(ring - Math.floor(ring), 1 - (ring - Math.floor(ring))) * 2.2
        jv = 1
      } else {
        const row = Math.floor(y / BH)
        const xx = x + (row % 2) * BL * 0.5
        const col = Math.floor(xx / BL)
        id = (row * 31 + col * 17) & 511
        ju = Math.min(xx / BL - col, 1 - (xx / BL - col)) * BL
        jv = Math.min(y / BH - row, 1 - (y / BH - row)) * BH
      }
      const isJoint = ju < J * 0.5 || jv < J * 0.5
      const tone = tones[id & 511]
      let col = isJoint ? mortar : lerp3(lerp3(brown, red, tone), pale, Math.max(0, tone - 0.75) * 1.6)
      const grit = fbm3(n3, x * 3, y * 3, 0.5, 3)
      col = lerp3(col, black, clamp01(soot(x, y) + grit * 0.25))
      const sh = 1 + n3(x * 18, y * 18, 2.2) * 0.12
      const k = (j * w + i) * 4
      ci.data[k] = col[0] * sh; ci.data[k + 1] = col[1] * sh; ci.data[k + 2] = col[2] * sh; ci.data[k + 3] = 255
      const bv = (isJoint ? 0.25 : 0.6 + grit * 0.15 + n3(x * 25, y * 25, 7) * 0.08) * 255
      bi.data[k] = bv; bi.data[k + 1] = bv; bi.data[k + 2] = bv; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  return { map: tex(c, true), bump: tex(b, false) }
}

/** Façade en mosaïque noire (tesselles brillantes), arc de briques, nom doré au-dessus. */
function mosaicFacade(w: number, h: number, x0: number, y1: number, sx: number, sy: number, seed: number, soot: Soot, arch: (x: number, y: number) => number, name: { text: string; y: number; size: number }) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const tones = Array.from({ length: 4096 }, () => rnd())
  const c = canvas(w, h), r = canvas(w, h), m = canvas(w, h), b = canvas(w, h)
  const cx = c.getContext('2d')!, rx = r.getContext('2d')!, mx = m.getContext('2d')!, bx = b.getContext('2d')!
  const ci = cx.createImageData(w, h), ri = rx.createImageData(w, h), bi = bx.createImageData(w, h)
  const t0 = hex('#080706'), t1 = hex('#191512'), grout = hex('#100e0c')
  const red = hex('#5e2c1d'), brown = hex('#3e2015'), black = hex('#0d0907')
  const T = 0.125
  for (let j = 0; j < h; j++) {
    const y = y1 - (j / h) * sy
    for (let i = 0; i < w; i++) {
      const x = x0 + (i / w) * sx
      const k = (j * w + i) * 4
      const ring = arch(x, y)
      let col: RGB, rough: number, bump: number
      const sooty = clamp01(soot(x, y) + fbm3(n3, x * 3, y * 3, 0.5, 3) * 0.2)
      if (ring >= 0) {
        const f = ring - Math.floor(ring)
        const joint = Math.min(f, 1 - f) < 0.05
        const tone = tones[(Math.floor(ring) * 7) & 4095]
        col = joint ? grout : lerp3(brown, red, tone)
        col = lerp3(col, black, clamp01(sooty * 0.8))
        rough = 0.9
        bump = joint ? 0.25 : 0.6 + n3(x * 20, y * 20, 2) * 0.1
      } else {
        const gx = x / T + 0.5 * (Math.floor(y / T) % 2), gy = y / T
        const ix = Math.floor(gx), iy = Math.floor(gy)
        const fx = gx - ix, fy = gy - iy
        const edge = Math.min(fx, 1 - fx, fy, 1 - fy)
        const tone = tones[((ix * 73856093) ^ (iy * 19349663)) & 4095]
        if (edge < 0.06) { col = grout; rough = 0.95; bump = 0.2 }
        else {
          col = lerp3(t0, t1, tone * tone)
          rough = 0.16 + tone * 0.14 + sooty * 0.45
          bump = 0.55 + smoothstep(0.06, 0.2, edge) * 0.25
        }
        col = lerp3(col, black, sooty * 0.5)
      }
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      ri.data[k] = ri.data[k + 1] = ri.data[k + 2] = rough * 255; ri.data[k + 3] = 255
      bi.data[k] = bi.data[k + 1] = bi.data[k + 2] = bump * 255; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); rx.putImageData(ri, 0, 0); bx.putImageData(bi, 0, 0)
  mx.fillStyle = '#000'; mx.fillRect(0, 0, w, h)
  // Nom de la maison en lettres dorées (Bodoni), posé sur la mosaïque.
  const px = (w / sx) * name.size
  const ty = ((y1 - name.y) / sy) * h
  const font = `500 ${px}px "Bodoni Moda Variable", Didot, serif`
  for (const [ctx, style] of [[cx, '#b8913f'], [mx, '#fff'], [rx, '#4a4a4a'], [bx, '#e0e0e0']] as const) {
    ctx.save()
    ctx.font = font
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px * 0.32}px`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = style
    ctx.fillText(name.text, w / 2 + px * 0.16, ty)
    ctx.restore()
  }
  return { map: tex(c, true), rough: tex(r, false), metal: tex(m, false), bump: tex(b, false) }
}

function flameTexture(seed: number) {
  const w = 128, h = 256
  const n3 = makeNoise3D(seed)
  const c = canvas(w, h)
  const cx = c.getContext('2d')!
  const img = cx.createImageData(w, h)
  for (let j = 0; j < h; j++) {
    const t = 1 - j / h // 0 en bas, 1 en haut
    for (let i = 0; i < w; i++) {
      const u = (i / w - 0.5) * 2
      const wob = fbm3(n3, t * 3, u * 0.5, 0.3, 3) * 0.5 * t
      const width = 0.75 * Math.pow(1 - t, 0.6) * (0.75 + 0.25 * Math.sin(t * 9 + seed))
      const d = Math.abs(u - wob) / Math.max(width, 1e-3)
      const core = clamp01(1 - d) * smoothstep(0, 0.12, t)
      const a = Math.pow(core, 1.4) * (1 - smoothstep(0.55, 1, t + n3(u * 3, t * 6, 1.1) * 0.2))
      const hot = clamp01(1 - t * 1.6) * core
      const k = (j * w + i) * 4
      img.data[k] = 255
      img.data[k + 1] = 90 + 140 * hot
      img.data[k + 2] = 20 + 120 * hot * hot
      img.data[k + 3] = a * 255
    }
  }
  cx.putImageData(img, 0, 0)
  return tex(c, true)
}

function sceneBrace(scene: THREE.Scene): StillSpec {
  const A = 2.7, HS = 0.8, B = 1.3 // bouche : demi-largeur, piédroits, flèche de l'arc
  const FX0 = -4.5, FY1 = 7.5, FW = 9, FH = 9
  // Façade percée de la bouche, épaisse de 3 (le tunnel d'entrée).
  const shape = new THREE.Shape()
  shape.moveTo(FX0, FY1 - FH); shape.lineTo(FX0 + FW, FY1 - FH); shape.lineTo(FX0 + FW, FY1); shape.lineTo(FX0, FY1); shape.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-A, 0); hole.lineTo(A, 0); hole.lineTo(A, HS)
  hole.absellipse(0, HS, A, B, 0, Math.PI, false, 0)
  hole.lineTo(-A, 0)
  shape.holes.push(hole)
  const RING = 1.05
  const archRing = (x: number, y: number) => {
    if (y < HS * 0.2) return -1
    const yy = Math.max(y - HS, 0)
    const e = Math.hypot(x / (A + RING * 0.5), yy / (B + RING * 0.5))
    const inner = Math.hypot(x / A, yy / B), outer = Math.hypot(x / (A + RING), yy / (B + RING))
    if (y < HS) return Math.abs(x) > A && Math.abs(x) < A + RING ? (y / 0.65) % 1 + 900 : -1
    if (inner < 1 || outer > 1 || e <= 0) return -1
    const ang = Math.atan2(yy / (B + RING * 0.5), x / (A + RING * 0.5))
    return (ang / Math.PI) * 23
  }
  const soot: Soot = (x, y) => {
    const plume = Math.exp(-((x / (2.2 + Math.max(0, y - 1) * 0.35)) ** 2)) * smoothstep(0.8, 3.2, y) * (1 - smoothstep(5.5, 8, y))
    const lip = Math.exp(-(((y - HS - B * 0.9) / 0.9) ** 2)) * Math.exp(-((x / 3.2) ** 2))
    return clamp01(0.3 + plume * 0.5 + lip * 0.18)
  }
  const fac = mosaicFacade(2560, 2560, FX0, FY1, FW, FH, 61, soot, archRing, { text: 'FORNO NERO', y: 3.8, size: 0.68 })
  for (const t of [fac.map, fac.rough, fac.metal, fac.bump]) { t.repeat.set(1 / FW, 1 / FH); t.offset.set(-FX0 / FW, -(FY1 - FH) / FH) }
  const facGeo = new THREE.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: false, curveSegments: 64 })
  {
    // Parois du tunnel : chaque triangle reçoit des UV projetées sur le plan le plus proche
    // de sa normale (sinon les briques s'étirent le long de l'arc).
    const side = facGeo.groups[1]
    const P = facGeo.attributes.position as THREE.BufferAttribute, U = facGeo.attributes.uv as THREE.BufferAttribute
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3()
    for (let i = side.start; i < side.start + side.count; i += 3) {
      a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2)
      nrm.subVectors(b, a).cross(c.clone().sub(a)).normalize()
      const ax = Math.abs(nrm.x), ay = Math.abs(nrm.y)
      for (let k = 0; k < 3; k++) {
        const v = [a, b, c][k]
        if (ay >= ax) U.setXY(i + k, v.x / 5, v.z / 3.9)
        else U.setXY(i + k, v.z / 5, v.y / 3.9)
      }
    }
  }
  const tun = brickCanvas(1024, 799, 0, 3.9, 5, 3.9, 62, (_x, y) => clamp01(0.5 + 0.35 * smoothstep(0.5, 3.5, y)))
  for (const t of [tun.map, tun.bump]) t.wrapS = t.wrapT = THREE.RepeatWrapping
  const facade = new THREE.Mesh(facGeo, [
    new THREE.MeshStandardMaterial({ map: fac.map, roughnessMap: fac.rough, metalnessMap: fac.metal, metalness: 1, bumpMap: fac.bump, bumpScale: 1.5, roughness: 1 }),
    new THREE.MeshStandardMaterial({ map: tun.map, bumpMap: tun.bump, bumpScale: 2, roughness: 0.92 }),
  ])
  facade.position.z = -3
  facade.castShadow = facade.receiveShadow = true
  scene.add(facade)

  // Seuil en pierre devant la bouche.
  const sill = new THREE.Mesh(new THREE.BoxGeometry(FW, 0.5, 2.6), new THREE.MeshStandardMaterial({ color: '#2a2420', roughness: 0.55, metalness: 0 }))
  sill.position.set(0, -0.25, 1.3)
  sill.receiveShadow = true
  scene.add(sill)

  // Dôme intérieur (bas, à la napolitaine) et sole.
  const DR = 6.5, DZ = -9.5
  const sootN = makeNoise3D(3)
  const domeT = brickCanvas(1024, 1024, 0, 4, 4, 4, 63, (x, y) => clamp01(0.84 + 0.3 * fbm3(sootN, x, y, 0, 2)))
  for (const t of [domeT.map, domeT.bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 5) }
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(DR, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: domeT.map, bumpMap: domeT.bump, bumpScale: 2, roughness: 0.92, side: THREE.BackSide }),
  )
  dome.scale.y = 4.2 / DR
  dome.position.z = DZ
  dome.receiveShadow = true
  scene.add(dome)
  const floorN = makeNoise3D(64)
  const fC = canvas(1024, 1024)
  {
    const fx = fC.getContext('2d')!
    const im = fx.createImageData(1024, 1024)
    const tile = hex('#7a5a40'), burnt = hex('#2a1a10'), ash = hex('#9a9188')
    for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) {
      const x = (i / 1024) * 13 - 6.5, z = (j / 1024) * 13 - 6.5
      const jt = Math.min(Math.abs(((x + 100) % 3.3) - 1.65), Math.abs(((z + 100) % 3.3) - 1.65))
      let col = lerp3(tile, burnt, clamp01(0.45 + fbm3(floorN, x * 0.6, z * 0.6, 1, 3) * 0.8))
      col = lerp3(col, ash, clamp01(fbm3(floorN, x * 2, z * 2, 5, 3) * 1.2 - 0.1) * 0.5)
      if (jt > 1.6) col = lerp3(col, burnt, 0.6)
      const k = (j * 1024 + i) * 4
      im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255
    }
    fx.putImageData(im, 0, 0)
  }
  const sole = new THREE.Mesh(new THREE.CircleGeometry(DR, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex(fC, true), roughness: 0.85 }))
  sole.position.z = DZ
  sole.receiveShadow = true
  scene.add(sole)

  // Le feu : bûches charbonneuses aux fentes rougeoyantes, braises, flammes.
  const FIRE = new THREE.Vector3(-3.3, 0, -12.2)
  const crackC = canvas(512, 256)
  {
    const cx = crackC.getContext('2d')!
    const im = cx.createImageData(512, 256)
    const n = makeNoise3D(71)
    for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) {
      const v = Math.abs(fbm3(n, i / 40, j / 40, 0.5, 4))
      const glow = clamp01(1 - v * 9) * (0.4 + 0.6 * clamp01(n(i / 90, j / 90, 3) + 0.5))
      const k = (j * 512 + i) * 4
      im.data[k] = 255 * glow; im.data[k + 1] = 110 * glow * glow; im.data[k + 2] = 20 * glow; im.data[k + 3] = 255
    }
    cx.putImageData(im, 0, 0)
  }
  const crack = tex(crackC, true)
  const logMat = new THREE.MeshStandardMaterial({ color: '#0c0806', roughness: 0.97, bumpMap: crack, bumpScale: -3, emissive: new THREE.Color('#ffffff'), emissiveMap: crack, emissiveIntensity: 4 })
  const logs: [number, number, number, number, number][] = [
    [0, 0.33, 0, 0.35, 0.2], [0.55, 0.33, 0.6, 0.32, -0.5], [0.2, 0.85, 0.25, 0.3, 0.9],
  ]
  logs.forEach(([x, y, z, r, rot]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 4.2, 28, 1), logMat)
    // Bûches couchées en travers, pointées vers le fond à droite (on voit leur longueur).
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(0.5 + rot * 0.4), 0, -Math.sin(0.5 + rot * 0.4)))
    m.position.copy(FIRE).add(new THREE.Vector3(x, y, z))
    m.castShadow = true
    scene.add(m)
  })
  const rnd = mulberry32(5)
  const ember = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#160e0a', roughness: 0.9, emissive: new THREE.Color('#ffffff') }), 420)
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = new THREE.Vector3(), p3 = new THREE.Vector3()
  for (let i = 0; i < 420; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.pow(rnd(), 0.7) * 3.2
    p3.set(FIRE.x + Math.cos(a) * rr * 1.2, 0.03, FIRE.z + Math.sin(a) * rr * 0.8)
    const s0 = 0.06 + rnd() * 0.16
    sc.set(s0, s0 * (0.5 + rnd() * 0.5), s0 * (0.7 + rnd() * 0.5))
    q.setFromEuler(e3.set(rnd() * 3, rnd() * 3, rnd() * 3))
    ember.setMatrixAt(i, mtx.compose(p3, q, sc))
    const heat = Math.max(0, 1 - rr / 3.4) * (0.35 + rnd() * 0.65)
    ember.setColorAt(i, new THREE.Color().setRGB(1.0 * heat * 3.2, 0.32 * heat * heat * 3.2, 0.04 * heat * 3))
  }
  ember.castShadow = true
  scene.add(ember)
  // instanceColor multiplie la couleur ET l'émission : la couleur de base reste sombre.
  ;(ember.material as THREE.MeshStandardMaterial).onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;')
      .replace('#include <color_fragment>', '')
  }

  const flames: THREE.Sprite[] = []
  const flameTex = [1, 2, 3, 4].map(flameTexture)
  for (let i = 0; i < 18; i++) {
    const m = new THREE.SpriteMaterial({ map: flameTex[i % 4], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 1, color: new THREE.Color(1.6, 1.2, 1.0) })
    const sp = new THREE.Sprite(m)
    const hgt = 1.8 + rnd() * 2.0
    sp.scale.set(hgt * 0.55, hgt, 1)
    sp.center.set(0.5, 0)
    sp.position.copy(FIRE).add(new THREE.Vector3((rnd() - 0.4) * 2.6, 0.25 + rnd() * 0.5, (rnd() - 0.2) * 1.8))
    sp.userData = { h: hgt }
    flames.push(sp)
    scene.add(sp)
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex[0], color: '#ff6a20', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }))
  glow.scale.set(6, 4.5, 1)
  glow.center.set(0.5, 0.1)
  glow.position.copy(FIRE).add(new THREE.Vector3(0.3, 0.1, 0.6))
  scene.add(glow)

  const pz = buildPizza('full')
  const pizza = new THREE.Group()
  for (const layer of pz.layers) for (const piece of layer) {
    const m = new THREE.Mesh(piece.geo, piece.mat)
    m.castShadow = !!piece.cast
    m.receiveShadow = !!piece.receive
    pizza.add(m)
  }
  pizza.scale.setScalar(0.9)
  pizza.rotation.y = 0.8
  pizza.position.set(1.0, 0.005, -5.6)
  scene.add(pizza)

  const fire = new THREE.PointLight('#ff8a3c', 520, 0, 2)
  fire.position.copy(FIRE).add(new THREE.Vector3(0.4, 1.4, 0.8))
  fire.castShadow = true
  fire.shadow.mapSize.set(1024, 1024)
  fire.shadow.bias = -0.002
  scene.add(fire)
  const coals = new THREE.PointLight('#ff4a12', 120, 0, 2)
  coals.position.copy(FIRE).add(new THREE.Vector3(1.4, 0.3, 1.6))
  scene.add(coals)
  const outside = new THREE.SpotLight('#ffcfa0', 420, 0, 0.45, 0.9, 2)
  outside.position.set(-8, 10, 10)
  outside.target.position.set(0, 3, 0)
  scene.add(outside, outside.target)

  return {
    camera: { fov: 27, pos: [0.7, 3.7, 21], target: [0, 2.3, -3], aperture: 0.12 },
    lights: [{ light: fire, jitter: 0.5 }, { light: coals, jitter: 0.6 }, { light: outside, jitter: 1 }],
    background: '#030201', exposure: 1.0, envIntensity: 0.12, vignette: 0.5, grain: 8,
    onFrame: () => {
      for (const f of flames) {
        const h = f.userData.h * (0.8 + rnd() * 0.4)
        f.scale.set(h * (0.45 + rnd() * 0.2), h, 1)
        f.material.rotation = (rnd() - 0.5) * 0.15
      }
      fire.intensity = 520 * (0.85 + rnd() * 0.3)
    },
  }
}

export const SCENES: Record<string, (scene: THREE.Scene) => StillSpec> = {
  tempo: scenePanetti,
  farina: sceneFontana,
  brace: sceneBrace,
}
