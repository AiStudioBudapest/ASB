import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fbm3, makeNoise3D, mix, mulberry32, smoothstep } from './noise'

// Unité : 1 ≈ 8,5 cm. Pizza de 3,54 de diamètre (≈ 30 cm), corniche de 0,235 de haut.
export const PIZZA_RADIUS = 1.77

// Profil de la pâte (rayon, hauteur) : du centre du dessous vers l'extérieur, autour de la
// corniche, puis jusqu'au centre du dessus. LatheGeometry le fait tourner autour de Y ; dans
// cet ordre les normales pointent vers l'extérieur.
const PROFILE: [number, number][] = [
  [0.0, -0.026], [0.9, -0.026], [1.5, -0.021], [1.7, -0.004], [1.765, 0.045], [1.76, 0.12],
  [1.71, 0.196], [1.61, 0.236], [1.5, 0.218], [1.4, 0.158], [1.3, 0.086], [1.16, 0.06],
  [0.62, 0.053], [0.0, 0.05],
]
const profileCurve = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)))

/** Point du profil à l'abscisse curviligne v (0 = centre du dessous, 1 = centre du dessus). */
export function profileAt(v: number, target = new THREE.Vector2()) {
  return profileCurve.getPointAt(Math.min(1, Math.max(0, v)), target)
}

/** Hauteur du dessus de la pâte (sous la sauce) à un rayon donné. */
export function doughTopY(r: number) {
  return mix(0.05, 0.06, smoothstep(0.0, 1.16, r))
}

export function makeDoughGeometry(segments: number, samples: number, seed = 7) {
  const pts = profileCurve.getSpacedPoints(samples - 1)
  const geo = new THREE.LatheGeometry(pts, segments)
  const n3 = makeNoise3D(seed)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.hypot(v.x, v.z)
    if (r < 1e-6) continue
    const c = v.x / r, s = v.z / r
    // Contour pas tout à fait rond (pâte étirée à la main).
    const wobble = 0.05 * fbm3(n3, c * 1.25, s * 1.25, 0.37, 3)
    // Corniche gonflée et irrégulière, avec quelques cloques.
    const rim = smoothstep(1.28, 1.5, r) * smoothstep(0.03, 0.15, v.y)
    const puff = rim * (0.05 * fbm3(n3, c * 3.1, s * 3.1, 2.7, 4) + 0.025)
    const blister = rim * Math.max(0, n3(c * 8.5, s * 8.5, 5.3) - 0.22) * 0.09
    const k = r / PIZZA_RADIUS
    const nr = r + wobble * k + (puff + blister) * 0.32
    v.set(c * nr, v.y + (puff + blister) * (v.y > 0.02 ? 0.95 : 0.15), s * nr)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  // Couture de LatheGeometry (première et dernière colonne au même endroit) : on moyenne
  // les normales des deux côtés pour ne pas voir de trait.
  const nor = geo.attributes.normal as THREE.BufferAttribute
  const n = pts.length
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  for (let j = 0; j < n; j++) {
    const i0 = j, i1 = segments * n + j
    a.fromBufferAttribute(nor, i0); b.fromBufferAttribute(nor, i1)
    a.add(b).normalize()
    nor.setXYZ(i0, a.x, a.y, a.z); nor.setXYZ(i1, a.x, a.y, a.z)
  }
  return geo
}

/** Disque de sauce avec un bord irrégulier et un léger relief (grille polaire). */
export function makeSauceGeometry(rings: number, segs: number, seed = 3) {
  const n3 = makeNoise3D(seed)
  const edge: number[] = []
  for (let s = 0; s <= segs; s++) {
    const th = (s / segs) * Math.PI * 2
    const c = Math.cos(th), sn = Math.sin(th)
    edge.push(1.2 + 0.05 * fbm3(n3, c * 2, sn * 2, 0.5, 3) + 0.018 * n3(c * 11, sn * 11, 1.7))
  }
  const positions: number[] = [], uvs: number[] = [], colors: number[] = [], index: number[] = []
  for (let k = 0; k <= rings; k++) {
    const t = k / rings
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2
      const r = t * edge[s]
      const x = Math.cos(th) * r, z = Math.sin(th) * r
      const relief = 0.006 * fbm3(n3, x * 3, z * 3, 4.2, 3)
      const y = doughTopY(r) + 0.012 * (1 - t * t) + relief * (1 - t) + 0.004
      positions.push(x, y, z)
      uvs.push(0.5 + x / 2.6, 0.5 + z / 2.6)
      // Bord plus foncé et plus fin (la sauce s'amincit et cuit sur les bords).
      const dark = mix(1, 0.62, smoothstep(0.78, 1, t))
      colors.push(dark, dark, dark)
    }
  }
  const row = segs + 1
  for (let k = 0; k < rings; k++) {
    for (let s = 0; s < segs; s++) {
      const a = k * row + s, b = a + row
      // Ordre choisi pour des normales vers le haut (+Y).
      index.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

/** Morceau de fior di latte fondu : sphère aplatie, contour irrégulier, dorure par endroits. */
export function makeCheeseGeometry(seed: number, size: number, detail: [number, number]) {
  const n3 = makeNoise3D(seed)
  let geo: THREE.BufferGeometry = new THREE.SphereGeometry(1, detail[0], detail[1])
  geo.deleteAttribute('uv')
  geo.deleteAttribute('normal')
  geo = mergeVertices(geo)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)
  const v = new THREE.Vector3()
  const cream = new THREE.Color('#f6efdf'), gold = new THREE.Color('#d9a25c'), tmp = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const outline = 1 + 0.32 * fbm3(n3, v.x * 1.6, v.y * 0.6, v.z * 1.6, 3)
    const top = v.y > 0 ? 1 : 0.25
    const ripple = 0.08 * n3(v.x * 5, v.y * 5, v.z * 5)
    v.set(v.x * size * outline, (v.y * 0.24 * top + ripple * 0.05 * top) * size, v.z * size * outline)
    pos.setXYZ(i, v.x, v.y, v.z)
    const brown = smoothstep(0.18, 0.55, n3(v.x * 6 + 3, 0.5, v.z * 6)) * (v.y > 0 ? 0.55 : 0)
    tmp.copy(cream).lerp(gold, brown)
    colors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

/** Feuille de basilic : grille sur la forme de la feuille, bombée, nervure centrale en creux. */
export function makeBasilGeometry(length: number, seed: number, rowsU = 18, colsW = 8) {
  const rnd = mulberry32(seed)
  const curl = 0.12 + rnd() * 0.08
  const positions: number[] = [], uvs: number[] = [], index: number[] = []
  for (let iu = 0; iu <= rowsU; iu++) {
    const u = iu / rowsU
    const half = length * 0.3 * Math.sin(Math.PI * Math.pow(u, 0.72)) * (1 - 0.12 * u)
    for (let iw = 0; iw <= colsW; iw++) {
      const w = (iw / colsW) * 2 - 1
      const x = w * half
      const z = (u - 0.18) * length
      const y = curl * length * (w * w) * 0.5 + 0.07 * length * Math.sin(Math.PI * u) - 0.012 * length * (1 - Math.abs(w))
      positions.push(x, y, z)
      uvs.push(w * 0.5 + 0.5, u)
    }
  }
  const row = colsW + 1
  for (let iu = 0; iu < rowsU; iu++) {
    for (let iw = 0; iw < colsW; iw++) {
      const a = iu * row + iw, b = a + row
      index.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

/** Copeau de parmesan : petite lame fine et vrillée. */
export function makeShavingGeometry(seed: number) {
  const rnd = mulberry32(seed)
  const w = 0.14 + rnd() * 0.08, h = 0.06 + rnd() * 0.03
  const geo = new THREE.PlaneGeometry(w, h, 8, 3)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const twist = 0.6 + rnd() * 0.8
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i)
    const t = x / w + 0.5
    const z = 0.035 * Math.sin(t * Math.PI) + y * Math.sin(t * twist) * 0.35
    pos.setZ(i, z)
  }
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

/** Répartition de points sur un disque sans trop de chevauchement (tirage avec rejet). */
export function scatterOnDisc(count: number, maxR: number, minDist: number, seed: number) {
  const rnd = mulberry32(seed)
  const out: THREE.Vector2[] = []
  let guard = 0
  while (out.length < count && guard++ < count * 400) {
    const a = rnd() * Math.PI * 2
    const r = Math.sqrt(rnd()) * maxR
    const p = new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)
    if (out.every((q) => q.distanceTo(p) >= minDist)) out.push(p)
  }
  return out
}

/**
 * Pelle à pizza en bois (lame aux coins arrondis + manche), posée à plat sous la pizza.
 * Le manche part vers +Z (vers le visiteur). UV : le fil du bois suit le manche, et le bord
 * avant de la lame (celui qui entre dans le four) tombe dans la partie roussie de la texture.
 */
export function makePeelGeometry() {
  const s = new THREE.Shape()
  const w = 2.05, top = 2.15, back = -1.75, neck = 0.24, end = -4.6
  s.moveTo(-neck, end + 0.2)
  s.quadraticCurveTo(-neck, end, 0, end)
  s.quadraticCurveTo(neck, end, neck, end + 0.2)
  s.lineTo(neck, back - 0.55)
  s.bezierCurveTo(neck + 0.3, back - 0.2, w, back - 0.1, w, back + 0.7)
  s.lineTo(w, top - 0.9)
  s.quadraticCurveTo(w, top, w - 0.9, top)
  s.lineTo(-w + 0.9, top)
  s.quadraticCurveTo(-w, top, -w, top - 0.9)
  s.lineTo(-w, back + 0.7)
  s.bezierCurveTo(-w, back - 0.1, -neck - 0.3, back - 0.2, -neck, back - 0.55)
  s.lineTo(-neck, end + 0.2)
  const depth = 0.06, bevel = 0.022
  const geo = new THREE.ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 20,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -(depth + bevel) - 0.03, 0.2)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const uv = geo.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (4.9 - pos.getZ(i)) / 7.4, (pos.getX(i) + 2.2) / 4.4)
  }
  return geo
}
