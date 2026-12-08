import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fbm3, makeNoise3D, mulberry32, smoothstep } from './noise'

// Les quatre pâtes fraîches du chapitre « La pasta », entièrement générées en code.
// Chaque géométrie tient à peu près dans une sphère de rayon 1, centrée sur l'origine.

const TAU = Math.PI * 2
const CREASE = Math.PI / 3

/** Rigatoni : tube à paroi épaisse, cannelé à l'extérieur, lisse à l'intérieur, légèrement courbé. */
export function makeRigatoniGeometry(seed = 41) {
  const L = 2.1, R = 0.4, T = 0.07, RIDGES = 20, DEPTH = 0.024
  const SEG = 140, ROWS = 36
  const n3 = makeNoise3D(seed)
  const col = (r: number, y: number) => new THREE.Vector2(r, y)
  const outer = new THREE.LatheGeometry(Array.from({ length: ROWS + 1 }, (_, i) => col(R, -L / 2 + (L * i) / ROWS)), SEG)
  const inner = new THREE.LatheGeometry(Array.from({ length: ROWS + 1 }, (_, i) => col(R - T, L / 2 - (L * i) / ROWS)), SEG)
  const top = new THREE.LatheGeometry([col(R, L / 2), col(R - T, L / 2)], SEG)
  const bottom = new THREE.LatheGeometry([col(R - T, -L / 2), col(R, -L / 2)], SEG)
  const geo = mergeGeometries([outer, inner, top, bottom])!
  ;[outer, inner, top, bottom].forEach((g) => g.dispose())

  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.hypot(v.x, v.z)
    const th = Math.atan2(v.x, v.z)
    // Cannelures sur la paroi extérieure seulement (crête un peu pointue, creux arrondi).
    const isOuter = r > R - T * 0.5
    const ridge = isOuter ? DEPTH * Math.pow(0.5 + 0.5 * Math.cos(RIDGES * th), 1.6) : 0
    // Irrégularité « faite main », identique dedans et dehors (épaisseur constante).
    const wobble = 0.018 * fbm3(n3, Math.cos(th) * 1.4, v.y * 1.1, Math.sin(th) * 1.4, 3)
    const k = (r + ridge + wobble) / Math.max(r, 1e-6)
    v.x *= k
    v.z *= k
    // Bords coupés pas tout à fait droits, tube très légèrement cintré.
    v.y += 0.03 * n3(Math.cos(th) * 2, Math.sign(v.y) * 3, Math.sin(th) * 2)
    v.x += 0.07 * (v.y / (L / 2)) ** 2
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  return creased(geo)
}

/** Orecchiette : petite coupe concave, centre fin, bord épais et irrégulier. */
export function makeOrecchietteGeometry(seed = 52) {
  // Profil fermé : dessous du centre vers le bord, tour du bord, dessus du bord vers le centre.
  const pts = [
    [0, -0.3], [0.2, -0.295], [0.4, -0.26], [0.62, -0.18], [0.82, -0.08], [0.95, 0.0],
    [0.99, 0.07], [0.95, 0.15], [0.87, 0.185], [0.76, 0.115], [0.6, -0.01], [0.4, -0.12],
    [0.2, -0.17], [0, -0.185],
  ].map(([r, y]) => new THREE.Vector3(r, y, 0))
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const prof = curve.getSpacedPoints(70).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
  prof[0].x = 0
  prof[prof.length - 1].x = 0
  const geo = new THREE.LatheGeometry(prof, 120)
  const n3 = makeNoise3D(seed)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.hypot(v.x, v.z)
    const th = Math.atan2(v.x, v.z)
    const rim = smoothstep(0.55, 0.95, r)
    // Bord ondulé et un peu plus haut d'un côté (pressé au pouce), forme légèrement ovale.
    v.y += rim * (0.06 * n3(Math.cos(th) * 1.3, Math.sin(th) * 1.3, 0.5) + 0.04 * Math.cos(th - 0.6))
    const k = 1 + 0.05 * n3(Math.cos(th) * 1.6, Math.sin(th) * 1.6, 2.5) * rim
    v.x *= 1.12 * k
    v.z *= 0.9 * k
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  return creased(geo)
}

/** Ravioli : coussin carré rempli au centre, bord plat ondulé (coupé à la roulette). */
export function makeRavioliGeometry(seed = 63) {
  const N = 84
  const n3 = makeNoise3D(seed)
  const topG = new THREE.PlaneGeometry(2, 2, N, N)
  topG.rotateX(-Math.PI / 2) // plan XZ, normales vers le haut
  const botG = topG.clone()
  const shape = (g: THREE.BufferGeometry, sign: 1 | -1) => {
    const pos = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      let u = pos.getX(i), w = pos.getZ(i)
      const au = Math.abs(u), aw = Math.abs(w)
      const m = Math.max(au, aw)
      // Rayon « carré arrondi » pour la bosse de farce.
      const rr = Math.pow(au ** 3.5 + aw ** 3.5, 1 / 3.5)
      const fill = Math.pow(1 - smoothstep(0.26, 0.68, rr), 0.8)
      const slab = 0.024 * (1 - smoothstep(0.8, 1, m))
      const lump = 1 + 0.08 * n3(u * 1.7, w * 1.7, sign)
      const y = sign > 0 ? 0.27 * fill * lump + slab : -(0.09 * fill + slab)
      // Bord ondulé : même vague sur les deux faces pour qu'elles se rejoignent.
      const s = au > aw ? w : u
      const edge = 0.032 * Math.cos(s * 9 * Math.PI) * smoothstep(0.86, 1, m)
      if (au > aw) u += Math.sign(u) * edge
      else w += Math.sign(w) * edge
      pos.setXYZ(i, u * 0.92, y, w * 0.92)
    }
  }
  shape(topG, 1)
  shape(botG, -1)
  // Face du dessous : ordre des sommets inversé pour que ses normales regardent vers le bas.
  const idx = botG.index!
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1)
    idx.setX(i + 1, idx.getX(i + 2))
    idx.setX(i + 2, b)
  }
  const geo = mergeGeometries([topG, botG])!
  topG.dispose()
  botG.dispose()
  return creased(geo, Math.PI / 4)
}

/**
 * Tagliatelle : nid de rubans enroulés autour d'un tore aplati (comme un vrai nid de pâtes
 * séchées), chaque ruban couché à plat sur la surface. Une seule face, matériau double face.
 */
export function makeTagliatelleGeometry(seed = 74) {
  const rnd = mulberry32(seed)
  const n3 = makeNoise3D(seed)
  const ribbons: THREE.BufferGeometry[] = []
  const RIBBONS = 9, STEPS = 380, WIDTH = 0.15, R0 = 0.56, FLAT = 0.72
  const p = new THREE.Vector3(), q = new THREE.Vector3(), tan = new THREE.Vector3()
  const nrm = new THREE.Vector3(), wdir = new THREE.Vector3(), prev = new THREE.Vector3()
  for (let k = 0; k < RIBBONS; k++) {
    const turns = 1 + rnd() * 0.35          // tours autour du nid
    const wraps = 3.4 + rnd() * 1.4         // tours autour du « boudin »
    const ph = rnd() * TAU, ps = rnd() * TAU
    const rr = 0.24 * (0.86 + 0.28 * (k / (RIBBONS - 1))) // couches successives : pas de chevauchement plat
    const at = (t: number, out: THREE.Vector3, normal?: THREE.Vector3) => {
      const phi = ph + t * turns * TAU
      const psi = ps + t * wraps * TAU
      const R = R0 + 0.035 * n3(t * 4, k * 1.3, 0.5)
      const r = rr * (1 + 0.06 * n3(t * 7, k, 2.2))
      out.set((R + r * Math.cos(psi)) * Math.cos(phi), r * Math.sin(psi) * FLAT, (R + r * Math.cos(psi)) * Math.sin(phi))
      normal?.set(Math.cos(psi) * Math.cos(phi), Math.sin(psi) / FLAT, Math.cos(psi) * Math.sin(phi)).normalize()
      return out
    }
    const positions: number[] = [], uvs: number[] = [], indices: number[] = []
    let len = 0
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS
      at(t, p, nrm)
      if (t < 1) tan.subVectors(at(t + 1e-3, q), p)
      else tan.subVectors(p, at(t - 1e-3, q))
      tan.normalize()
      if (i > 0) len += p.distanceTo(prev)
      prev.copy(p)
      // Largeur couchée sur la surface du nid, perpendiculaire au ruban.
      wdir.crossVectors(tan, nrm).normalize()
      const w = (WIDTH / 2) * (1 + 0.07 * n3(t * 11, k * 1.7, 1.1))
      positions.push(p.x + wdir.x * w, p.y + wdir.y * w, p.z + wdir.z * w)
      positions.push(p.x - wdir.x * w, p.y - wdir.y * w, p.z - wdir.z * w)
      uvs.push(len * 0.6, 0, len * 0.6, 1)
      if (i > 0) {
        const j = (i - 1) * 2
        indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    ribbons.push(g)
  }
  const geo = mergeGeometries(ribbons)!
  ribbons.forEach((g) => g.dispose())
  geo.computeBoundingSphere()
  return geo
}

/** Normales lissées sauf sur les arêtes vives (bords coupés, coins), y compris aux coutures. */
function creased(geo: THREE.BufferGeometry, angle = CREASE) {
  const out = toCreasedNormals(geo, angle)
  geo.dispose()
  out.computeBoundingSphere()
  return out
}
