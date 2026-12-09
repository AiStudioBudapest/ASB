// Atelier 3D de DYRA : verres (coupe cannelée comme ceux du bar, verre à shot, verre droit),
// boissons, bouton de rose, framboises, cubes de mangue, pétales. Tout est procédural :
// aucun modèle téléchargé, aucune fausse photo de produit.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Quality = 'high' | 'low'

/** Lathe « maison » : profil (r, y) tourné autour de Y, avec cannelures optionnelles. */
function lathe(
  profile: [number, number][],
  segments: number,
  ribs = 0,
  ribDepth = 0,
  ribFrom = Infinity,
): THREE.BufferGeometry {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const rows = profile.length
  for (let s = 0; s <= segments; s++) {
    const t = (s / segments) * Math.PI * 2
    const c = Math.cos(t)
    const n = Math.sin(t)
    for (let i = 0; i < rows; i++) {
      let [r, y] = profile[i]
      if (ribs && y > ribFrom && r > 0.02) {
        const k = Math.min(1, (y - ribFrom) / 0.12)
        r += ribDepth * k * (0.5 + 0.5 * Math.cos(t * ribs))
      }
      pos.push(r * n, y, r * c)
      uv.push(s / segments, i / (rows - 1))
    }
  }
  for (let s = 0; s < segments; s++) {
    for (let i = 0; i < rows - 1; i++) {
      const a = s * rows + i
      const b = (s + 1) * rows + i
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Lisse une polyligne (Catmull-Rom) pour des courbes de verre propres. */
function smooth(points: [number, number][], div = 6): [number, number][] {
  const curve = new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y)))
  return curve.getPoints(points.length * div).map((p) => [Math.max(0, p.x), p.y])
}

/** Verre clair ; `tint` = verre teinté (couleur d'atténuation), utilisé dans le hero. */
export const glassMaterial = (_q: Quality, tint?: string) =>
  new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.04,
    transmission: 1,
    thickness: tint ? 0.4 : 0.22,
    ior: 1.5,
    attenuationColor: new THREE.Color(tint || '#ffffff'),
    attenuationDistance: tint ? 0.9 : Infinity,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.1,
    side: THREE.FrontSide,
  })

let froth: THREE.Texture | null = null
/** Petites bulles / grain de smoothie, en relief (bumpMap) : canvas, aucun fichier. */
function frothTexture() {
  if (froth) return froth
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 256, 256)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 256, y = rnd() * 256, r = 0.6 + rnd() * rnd() * 3.2
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, 'rgba(255,255,255,0.55)')
    grd.addColorStop(1, 'rgba(128,128,128,0)')
    g.fillStyle = grd
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
  }
  froth = new THREE.CanvasTexture(c)
  froth.wrapS = froth.wrapT = THREE.RepeatWrapping
  froth.repeat.set(6, 3)
  return froth
}

export function liquidMaterial(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    clearcoat: 0.55,
    clearcoatRoughness: 0.35,
    sheen: 0.25,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color('#ffffff'),
    envMapIntensity: 0.85,
    bumpMap: frothTexture(),
    bumpScale: 0.35,
    ...opts,
  })
}

// ── Verres ────────────────────────────────────────────────────────────────────────────────

/** Coupe à pied cannelée (comme les coupes en verre côtelé du bar). Hauteur ≈ 1,9. */
export function coupe(q: Quality) {
  const seg = q === 'high' ? 160 : 72
  const outer = smooth([
    [0.6, 0.0], [0.615, 0.02], [0.56, 0.045], [0.34, 0.085], [0.14, 0.13], [0.07, 0.2], [0.055, 0.6], [0.06, 1.0],
    [0.1, 1.12], [0.42, 1.2], [0.78, 1.3], [0.9, 1.45], [0.95, 1.72], [0.98, 1.9],
  ])
  const inner = smooth([
    [0.955, 1.9], [0.925, 1.72], [0.875, 1.46], [0.75, 1.32], [0.4, 1.235], [0.0, 1.215],
  ])
  const profile: [number, number][] = [...outer, [0.968, 1.905], ...inner]
  return lathe(profile, seg, q === 'high' ? 28 : 18, 0.018, 1.22)
}

/** Volume de liquide d'une coupe, rempli jusqu'à la hauteur h (1,25 → 1,85). */
export function coupeLiquid(q: Quality, h = 1.74) {
  const seg = q === 'high' ? 96 : 48
  const wall = (y: number) => {
    // rayon intérieur du bol à la hauteur y (approximation du profil intérieur)
    const pts: [number, number][] = [[0.0, 1.222], [0.4, 1.242], [0.74, 1.325], [0.865, 1.46], [0.915, 1.72], [0.945, 1.9]]
    for (let i = 0; i < pts.length - 1; i++) {
      const [r0, y0] = pts[i], [r1, y1] = pts[i + 1]
      if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
    }
    return 0.945
  }
  const ys: number[] = []
  for (let y = 1.226; y < h; y += 0.02) ys.push(y)
  ys.push(h)
  const side: [number, number][] = ys.map((y) => [wall(y) - 0.012, y])
  // Fond, flanc, puis dessus (disque) avec un léger ménisque.
  const top = side[side.length - 1][0]
  const profile: [number, number][] = [[0, 1.226], ...side, [top * 0.985, h + 0.006], [top * 0.6, h + 0.012], [0, h + 0.014]]
  return lathe(profile, seg)
}

/** Verre à shot épais. Hauteur ≈ 0,95. */
export function shotGlass(q: Quality) {
  const seg = q === 'high' ? 120 : 56
  const profile: [number, number][] = [
    [0.0, 0.0], [0.36, 0.0], [0.38, 0.03], [0.4, 0.5], [0.44, 0.95], [0.41, 0.955], [0.37, 0.52], [0.34, 0.2], [0.0, 0.19],
  ]
  return lathe(smooth(profile, 4), seg, q === 'high' ? 22 : 0, 0.012, 0.12)
}

export function shotLiquid(q: Quality, h = 0.72) {
  const seg = q === 'high' ? 80 : 40
  const r = (y: number) => 0.335 + (y - 0.2) * 0.067
  const profile: [number, number][] = [[0, 0.2], [r(0.2), 0.2], [r(h), h], [r(h) * 0.6, h + 0.008], [0, h + 0.01]]
  return lathe(profile, seg)
}

/** Verre droit (latte, matcha). Hauteur ≈ 1,6. */
export function tumbler(q: Quality) {
  const seg = q === 'high' ? 140 : 64
  const profile: [number, number][] = [
    [0.0, 0.0], [0.5, 0.0], [0.53, 0.04], [0.6, 1.6], [0.575, 1.605], [0.505, 0.14], [0.0, 0.12],
  ]
  return lathe(smooth(profile, 4), seg)
}

/** Couches de boisson dans le verre droit : [hauteur de fin, couleur][] depuis le fond.
 *  Une seule surface, couleurs fondues entre les couches (comme une boisson versée). */
export function tumblerLayers(q: Quality, layers: [number, string][]) {
  const seg = q === 'high' ? 96 : 48
  const r = (y: number) => 0.5 + ((y - 0.12) * 0.07) / 1.48 - 0.008
  const top = layers[layers.length - 1][0]
  const ys: number[] = []
  for (let y = 0.125; y < top; y += 0.015) ys.push(y)
  ys.push(top)
  const profile: [number, number][] = [[0, 0.125], ...ys.map((y) => [r(y), y] as [number, number]), [r(top) * 0.6, top + 0.01], [0, top + 0.012]]
  const g = lathe(profile, seg)
  const cols = layers.map(([, c]) => new THREE.Color(c))
  const colorAt = (y: number) => {
    const c = cols[0].clone()
    for (let i = 0; i < layers.length - 1; i++) {
      const edge = layers[i][0]
      const t = THREE.MathUtils.smoothstep(y, edge - 0.07, edge + 0.07)
      c.lerp(cols[i + 1], t)
    }
    return c
  }
  const p = g.attributes.position as THREE.BufferAttribute
  const col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const c = colorAt(p.getY(i))
    col.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return new THREE.Mesh(g, liquidMaterial('#ffffff', { vertexColors: true }))
}

// ── Garnitures ────────────────────────────────────────────────────────────────────────────

/** Bouton de rose séchée (comme sur les smoothies de DYRA). */
export function roseBud(q: Quality) {
  const g = new THREE.Group()
  const petal = new THREE.MeshPhysicalMaterial({
    color: '#c97a95', roughness: 0.6, sheen: 1, sheenColor: new THREE.Color('#ffd6e4'), side: THREE.DoubleSide,
  })
  const deep = new THREE.MeshPhysicalMaterial({ color: '#9d4a6b', roughness: 0.55, sheen: 0.8, side: THREE.DoubleSide })
  const green = new THREE.MeshStandardMaterial({ color: '#7d8a4f', roughness: 0.8, side: THREE.DoubleSide })
  const s = q === 'high' ? 32 : 16
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, s, s), deep)
  core.scale.set(1, 1.35, 1)
  core.position.y = 0.09
  g.add(core)
  for (let i = 0; i < 6; i++) {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.095 + i * 0.006, s, s, 0, Math.PI * 0.9, Math.PI * 0.2, Math.PI * 0.62),
      i % 2 ? petal : deep,
    )
    shell.rotation.y = (i / 6) * Math.PI * 2 + i * 0.4
    shell.scale.set(1, 1.25, 1)
    shell.position.y = 0.08
    g.add(shell)
  }
  for (let i = 0; i < 5; i++) {
    const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.14, 6, 1, true), green)
    sepal.position.set(Math.sin((i / 5) * 6.283) * 0.05, 0.02, Math.cos((i / 5) * 6.283) * 0.05)
    sepal.rotation.set(Math.cos((i / 5) * 6.283) * 1.9, 0, -Math.sin((i / 5) * 6.283) * 1.9)
    g.add(sepal)
  }
  return g
}

/** Framboise : cœur + drupéoles fusionnées en une seule géométrie. */
export function raspberryGeometry(q: Quality) {
  const parts: THREE.BufferGeometry[] = []
  const d = q === 'high' ? 10 : 6
  const n = q === 'high' ? 70 : 34
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 1.55 // calotte un peu plus que la moitié
    if (y < -0.62) break
    const rad = Math.sqrt(Math.max(0, 1 - y * y))
    const th = golden * i
    const b = new THREE.SphereGeometry(0.27, d, d)
    b.translate(Math.cos(th) * rad, y * 1.12, Math.sin(th) * rad)
    parts.push(b)
  }
  const core = new THREE.SphereGeometry(0.92, d * 2, d * 2)
  core.scale(1, 1.1, 1)
  parts.push(core)
  const g = mergeGeometries(parts)!
  g.scale(0.11, 0.11, 0.11)
  return g
}

export const raspberryMaterial = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#b3123a', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25,
    sheen: 0.7, sheenColor: new THREE.Color('#ff8fb0'), envMapIntensity: 1,
  })

export function mangoGeometry() {
  return new RoundedBoxGeometry(0.2, 0.2, 0.2, 4, 0.045)
}
export const mangoMaterial = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#ffab2e', roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.2,
    sheen: 0.5, sheenColor: new THREE.Color('#fff2c4'), envMapIntensity: 1.1,
  })

/** Pétale de rose : ovale courbé, double face. */
export function petalGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.09, 0.02, 0.13, 0.13, 0.08, 0.22)
  s.bezierCurveTo(0.05, 0.27, -0.05, 0.27, -0.08, 0.22)
  s.bezierCurveTo(-0.13, 0.13, -0.09, 0.02, 0, 0)
  const g = new THREE.ShapeGeometry(s, 16)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    p.setZ(i, x * x * 2.6 - Math.sin(y * 9) * 0.012 + y * y * 0.6)
  }
  g.computeVertexNormals()
  g.translate(0, -0.11, 0)
  return g
}
export const petalMaterial = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#e7a3b6', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#fff0f5'),
    side: THREE.DoubleSide, transmission: 0.25, thickness: 0.02,
  })

// ── Boissons complètes (pour l'accueil et les images de la carte) ─────────────────────────

export type DrinkKind = 'coupe' | 'shot' | 'tumbler'
export interface DrinkSpec {
  kind: DrinkKind
  color?: string
  layers?: [number, string][]
  rose?: boolean
  foam?: string
}

export const DRINKS: Record<string, DrinkSpec> = {
  'golden-glow': { kind: 'coupe', color: '#f2a33a' },
  'rose-elixir': { kind: 'coupe', color: '#e2737f', rose: true },
  'berry-silk': { kind: 'coupe', color: '#8a1d48', rose: true },
  'morning-reset': { kind: 'shot', color: '#efc75a' },
  'perfect-skin': { kind: 'shot', color: '#4a1036' },
  'timeless-beauty': { kind: 'shot', color: '#a3112f' },
  'silk-latte': { kind: 'tumbler', layers: [[0.62, '#6b4128'], [1.3, '#c9a17c'], [1.42, '#f4eadf']] },
  'caramel-dream': { kind: 'tumbler', layers: [[0.34, '#b8722c'], [1.12, '#a8794f'], [1.4, '#f6ece0']] },
  'matcha-latte': { kind: 'tumbler', layers: [[0.7, '#7f9b45'], [1.3, '#cfdcae'], [1.42, '#f3f1e3']] },
  'strawberry-matcha': { kind: 'tumbler', layers: [[0.45, '#e77f93'], [0.95, '#f2e4dc'], [1.42, '#87a24c']] },
}

export function buildDrink(spec: DrinkSpec, q: Quality, tint?: string) {
  const g = new THREE.Group()
  const glass = glassMaterial(q, tint)
  if (spec.kind === 'coupe') {
    g.add(new THREE.Mesh(coupe(q), glass))
    const liq = new THREE.Mesh(coupeLiquid(q), liquidMaterial(spec.color!))
    liq.renderOrder = -1
    g.add(liq)
    if (spec.rose) {
      const r = roseBud(q)
      r.position.set(0.12, 1.745, 0.05)
      r.rotation.set(1.2, 0.3, 0.4)
      r.scale.setScalar(1.25)
      g.add(r)
    }
    g.position.y = -0.95
  } else if (spec.kind === 'shot') {
    g.add(new THREE.Mesh(shotGlass(q), glass))
    g.add(new THREE.Mesh(shotLiquid(q), liquidMaterial(spec.color!, { roughness: 0.18, clearcoat: 1, sheen: 0.2 })))
    g.scale.setScalar(1.55)
    g.position.y = -0.74
  } else {
    g.add(new THREE.Mesh(tumbler(q), glass))
    g.add(tumblerLayers(q, spec.layers!))
    g.scale.setScalar(1.12)
    g.position.y = -0.9
  }
  return g
}

/** Environnement de studio doux (rose poudré), sans fichier HDR à télécharger. */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#caa3ae')
  const box = new THREE.BoxGeometry(1, 1, 1)
  const light = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number]) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) }))
    m.position.set(...pos)
    m.scale.set(...scale)
    scene.add(m)
  }
  // Grandes boîtes à lumière (douce à gauche, liseré à droite, plafond) et quelques
  // panneaux sombres bordeaux : ce sont eux qui dessinent les arêtes du verre.
  light('#ffffff', 8, [-5, 2, 3], [0.2, 5, 4])
  light('#ffe3ec', 5, [5, 1.5, -1], [0.2, 4, 1.4])
  light('#ffffff', 5, [0, 6, 0], [5, 0.2, 5])
  light('#fff6f0', 4, [2.5, 2.5, 6], [1.6, 1.6, 0.2])
  light('#3a0b1d', 1, [5, 0, 3], [0.2, 6, 2.2])
  light('#2a0814', 1, [-5, -1, -3], [0.2, 6, 3])
  light('#5a1a2e', 1, [0, -5, 0], [8, 0.2, 8])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(scene, 0.04).texture
  pmrem.dispose()
  return env
}
