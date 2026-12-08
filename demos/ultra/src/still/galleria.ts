import * as THREE from 'three'
import { clamp01, fbm3, makeNoise3D, mulberry32, smoothstep, type Noise3 } from '../three/noise'
import { makeBasilGeometry } from '../three/pizzaGeometry'
import { canvas, hex, lerp3, tex, type RGB, type StillSpec } from './kit'

// Natures mortes de la galerie « Natura morta ». À la manière des tableaux baroques (Caravage,
// Sánchez Cotán) : les objets posés sur un rebord de pierre devant un mur sombre, une seule
// lumière chaude venue d'en haut à gauche. Unité : 1 = 10 cm. Le rebord : dessus en y = 0,
// face avant en z = +D/2, mur du fond en z = -D/2.

// ---------------------------------------------------------------------------------------
// Rebord de pierre (travertin) et mur.

type Face = { map: THREE.Texture; roughnessMap: THREE.Texture; bumpMap: THREE.Texture }

function stoneAt(n3: Noise3, x: number, y: number, z: number): { col: RGB; rough: number; bump: number } {
  const base = hex('#756a5a'), dark = hex('#51483c'), warm = hex('#8a7a63'), grey = hex('#686259'), pit = hex('#3a3229')
  const m = fbm3(n3, x * 0.55, y * 0.55, z * 0.55, 4)
  let col = lerp3(base, dark, smoothstep(-0.15, 0.55, m) * 0.7)
  // Taches d'usage : nuages plus sombres, plus larges.
  col = lerp3(col, dark, smoothstep(0.15, 0.5, fbm3(n3, x * 0.22 + 7, y * 0.22, z * 0.22, 3)) * 0.45)
  col = lerp3(col, warm, smoothstep(0.05, 0.6, fbm3(n3, x * 1.6 + 3, y * 1.6, z * 1.6, 3)) * 0.4)
  // Lits du travertin : veines allongées dans le sens de la longueur (x).
  const layer = fbm3(n3, x * 0.35, y * 6.5, z * 6.5, 3)
  col = lerp3(col, grey, smoothstep(0.15, 0.55, layer) * 0.35)
  // Pores allongés.
  const p = n3(x * 5, y * 26, z * 26) * 0.7 + n3(x * 11, y * 52, z * 52) * 0.3
  const pore = smoothstep(0.4, 0.58, p)
  col = lerp3(col, pit, pore * 0.45)
  const g = n3(x * 70, y * 70, z * 70) * 0.07
  col = [col[0] * (1 + g), col[1] * (1 + g), col[2] * (1 + g)]
  return { col, rough: 0.58 + pore * 0.3 + g, bump: 0.56 - pore * 0.42 + g * 1.5 }
}

function stoneFace(n3: Noise3, w: number, h: number, at: (u: number, v: number) => [number, number, number]): Face {
  const cC = canvas(w, h), rC = canvas(w, h), bC = canvas(w, h)
  const cx = cC.getContext('2d')!, rx = rC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, h), ri = rx.createImageData(w, h), bi = bx.createImageData(w, h)
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const [x, y, z] = at(i / (w - 1), j / (h - 1))
      const s = stoneAt(n3, x, y, z)
      const k = (j * w + i) * 4
      ci.data[k] = s.col[0]; ci.data[k + 1] = s.col[1]; ci.data[k + 2] = s.col[2]; ci.data[k + 3] = 255
      const r = clamp01(s.rough) * 255, b = clamp01(s.bump) * 255
      ri.data[k] = r; ri.data[k + 1] = r; ri.data[k + 2] = r; ri.data[k + 3] = 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); rx.putImageData(ri, 0, 0); bx.putImageData(bi, 0, 0)
  return { map: tex(cC, true), roughnessMap: tex(rC, false), bumpMap: tex(bC, false) }
}

export function makeLedge(scene: THREE.Scene, seed: number, W = 10, D = 3, H = 2.6, R = 0.06) {
  const n3 = makeNoise3D(seed)
  const PX = 200
  const topD = D - R
  const top = stoneFace(n3, Math.round(W * PX), Math.round(topD * PX), (u, v) => [-W / 2 + W * u, 0, -D / 2 + topD * v])
  const frontH = H - R
  const front = stoneFace(n3, Math.round(W * PX), Math.round(frontH * PX), (u, v) => [-W / 2 + W * u, -R - frontH * v, D / 2])
  const mat = (f: Face) => new THREE.MeshStandardMaterial({ ...f, roughness: 1, bumpScale: 1.4 })
  const topG = new THREE.PlaneGeometry(W, topD)
  topG.rotateX(-Math.PI / 2)
  const topM = new THREE.Mesh(topG, mat(top))
  topM.position.z = -D / 2 + topD / 2
  topM.receiveShadow = true
  const frontM = new THREE.Mesh(new THREE.PlaneGeometry(W, frontH), mat(front))
  frontM.position.set(0, -R - frontH / 2, D / 2)
  frontM.receiveShadow = true
  // Arête avant légèrement arrondie : elle attrape la lumière comme une vraie pierre taillée.
  const edgeG = new THREE.CylinderGeometry(R, R, W, 32, 1, true)
  edgeG.rotateZ(Math.PI / 2)
  const edge = new THREE.Mesh(edgeG, new THREE.MeshStandardMaterial({ color: '#7a6e5d', roughness: 0.55 }))
  edge.position.set(0, -R, D / 2 - R)
  edge.receiveShadow = true
  scene.add(topM, frontM, edge)
  return { W, D, H }
}

/** Mur du fond : enduit sombre et chaud, à peine nuancé. */
export function makeWall(scene: THREE.Scene, seed: number, z: number, w = 30, h = 20, color = '#251d16') {
  const n3 = makeNoise3D(seed)
  const cw = 1024, ch = Math.round((1024 * h) / w)
  const c = canvas(cw, ch), b = canvas(cw, ch)
  const cx = c.getContext('2d')!, bx = b.getContext('2d')!
  const ci = cx.createImageData(cw, ch), bi = bx.createImageData(cw, ch)
  const base = hex(color), dark = lerp3(base, [0, 0, 0], 0.35), light = lerp3(base, hex('#6b5946'), 0.35)
  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      const x = (i / cw) * w, y = (j / ch) * h
      const m = fbm3(n3, x * 0.4, y * 0.4, 1.3, 4)
      let col = lerp3(base, dark, smoothstep(0, 0.6, m) * 0.6)
      col = lerp3(col, light, smoothstep(0.1, 0.6, -m) * 0.4)
      const k = (j * cw + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const bb = (0.5 + fbm3(n3, x * 6, y * 6, 4.4, 3) * 0.35) * 255
      bi.data[k] = bb; bi.data[k + 1] = bb; bi.data[k + 2] = bb; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex(c, true), bumpMap: tex(b, false), bumpScale: 0.8, roughness: 0.95 }),
  )
  wall.position.set(0, h / 2 - 4, z)
  wall.receiveShadow = true
  scene.add(wall)
  return wall
}

/** Pose un objet sur le plan y = y0 (d'après sa boîte englobante, rotations comprises). */
function restOn(obj: THREE.Object3D, y0 = 0, ref: THREE.Object3D = obj) {
  obj.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(ref, true)
  obj.position.y += y0 - box.min.y
  return obj
}

// Ombre de contact : tache sombre et floue juste sous l'objet (l'occlusion que la carte
// d'ombres ne donne pas). Ellipse rx × rz, tournée de ry autour de la verticale.
let contactTex: THREE.Texture | null = null
function contactShadow(scene: THREE.Scene, x: number, z: number, rx: number, rz: number, ry = 0, strength = 0.7) {
  if (!contactTex) {
    const c = canvas(256, 256)
    const g = c.getContext('2d')!
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grd.addColorStop(0, 'rgba(0,0,0,1)')
    grd.addColorStop(0.35, 'rgba(0,0,0,0.55)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 256)
    contactTex = tex(c, false)
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rz * 2),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: strength, depthWrite: false, color: '#000000', polygonOffset: true, polygonOffsetFactor: -2 }),
  )
  m.rotation.set(-Math.PI / 2, 0, ry)
  m.position.set(x, 0.002, z)
  scene.add(m)
}

function keyLight(pos: [number, number, number], target: [number, number, number], intensity: number, angle = 0.42) {
  const key = new THREE.SpotLight('#ffd3a2', intensity, 0, angle, 1, 2)
  key.position.set(...pos)
  key.target.position.set(...target)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0002
  key.shadow.normalBias = 0.006
  return key
}

// ---------------------------------------------------------------------------------------
// Pomodori : tomates San Marzano (allongées, pointe au bout, épaules plus claires).

function makeTomatoGeometry(seed: number, L: number, R: number) {
  const g = new THREE.SphereGeometry(1, 120, 84)
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const bend = (rnd() - 0.5) * 0.5
  const lobePhase = rnd() * 6.28
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i)
    const phi = Math.atan2(z0, x0)
    let r = Math.pow(Math.sqrt(Math.max(0, 1 - y0 * y0)), 0.86)
    r *= y0 < 0 ? 1 - 0.22 * Math.pow(-y0, 1.6) : 1 + 0.04 * y0 * (1 - y0)
    r *= 1 + 0.06 * Math.cos(3 * phi + lobePhase) * (1 - y0 * y0)
    r *= 1 + 0.07 * fbm3(n3, x0 * 1.3, y0 * 1.3, z0 * 1.3, 2) + 0.015 * n3(x0 * 5, y0 * 5, z0 * 5)
    let y = y0 * L * 0.5
    y -= 0.022 * L * smoothstep(0.95, 1, y0)
    y -= 0.03 * L * smoothstep(0.85, 1, -y0)
    const t = y / (L * 0.5)
    pos.setXYZ(i, Math.cos(phi) * r * R + bend * R * t * t, y, Math.sin(phi) * r * R)
  }
  g.computeVertexNormals()
  return g
}

function tomatoTextures(seed: number) {
  const w = 1024, h = 768
  const n3 = makeNoise3D(seed)
  const cC = canvas(w, h), rC = canvas(w, h), bC = canvas(w, h)
  const cx = cC.getContext('2d')!, rx = rC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, h), ri = rx.createImageData(w, h), bi = bx.createImageData(w, h)
  const red = hex('#98120a'), deep = hex('#620906'), bright = hex('#b82414'), shoulder = hex('#c2531c'), green = hex('#7d6a22')
  for (let j = 0; j < h; j++) {
    const th = (j / (h - 1)) * Math.PI
    for (let i = 0; i < w; i++) {
      const ph = (i / w) * Math.PI * 2
      const dx = -Math.cos(ph) * Math.sin(th), dy = Math.cos(th), dz = Math.sin(ph) * Math.sin(th)
      let col = lerp3(red, deep, smoothstep(-0.1, 0.55, fbm3(n3, dx * 1.6, dy * 1.6, dz * 1.6, 3)) * 0.55)
      // Stries claires dans la longueur, épaules orangées, vert près du pédoncule.
      const streak = n3(dx * 8, dy * 1.2, dz * 8)
      col = lerp3(col, bright, smoothstep(0.1, 0.5, streak) * 0.35)
      col = lerp3(col, shoulder, smoothstep(0.82, 0.99, dy) * 0.3 * smoothstep(-0.3, 0.4, n3(dx * 5, dy * 5, dz * 5)))
      col = lerp3(col, green, smoothstep(0.975, 0.998, dy) * 0.4)
      col = lerp3(col, hex('#4a3a1c'), smoothstep(0.994, 0.9995, dy) * 0.85)
      const ln = n3(dx * 130, dy * 130, dz * 130)
      const dot = ln > 0.55 ? Math.min(1, (ln - 0.55) * 6) : 0
      col = lerp3(col, hex('#e08060'), dot * 0.25)
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const rough = (0.26 + 0.14 * (fbm3(n3, dx * 6, dy * 6, dz * 6, 2) + 0.5) + 0.25 * smoothstep(0.95, 1, dy)) * 255
      ri.data[k] = rough; ri.data[k + 1] = rough; ri.data[k + 2] = rough; ri.data[k + 3] = 255
      const b = (0.5 + fbm3(n3, dx * 22, dy * 22, dz * 22, 3) * 0.04 + fbm3(n3, dx * 70, dy * 70, dz * 70, 2) * 0.08 + dot * 0.05) * 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); rx.putImageData(ri, 0, 0); bx.putImageData(bi, 0, 0)
  return { map: tex(cC, true), roughnessMap: tex(rC, false), bumpMap: tex(bC, false) }
}

/** Sépale du calice : lanière étroite qui s'écarte du pédoncule et retombe sur l'épaule. */
function makeSepalGeometry(len: number, width: number, droop: number, seed: number) {
  const rnd = mulberry32(seed)
  const ROWS = 14, COLS = 4
  const twist = (rnd() - 0.5) * 0.8
  const positions: number[] = [], uvs: number[] = [], index: number[] = []
  for (let iu = 0; iu <= ROWS; iu++) {
    const u = iu / ROWS
    const half = width * Math.min(1, u * 5) * Math.pow(1 - u, 0.8) * 0.5
    const ang = twist * u
    for (let iw = 0; iw <= COLS; iw++) {
      const s = (iw / COLS) * 2 - 1
      const x = u * len
      const y = -droop * len * u * u + Math.abs(s) * half * 0.35
      const zz = s * half
      positions.push(x, y + Math.sin(ang) * zz * 0.3, zz * Math.cos(ang))
      uvs.push(s * 0.5 + 0.5, u)
    }
  }
  for (let iu = 0; iu < ROWS; iu++) {
    for (let iw = 0; iw < COLS; iw++) {
      const a = iu * (COLS + 1) + iw, b = a + COLS + 1
      index.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function makeTomato(seed: number, L = 0.8, R = 0.19, withCalyx = true) {
  const group = new THREE.Group()
  const mat = new THREE.MeshPhysicalMaterial({
    ...tomatoTextures(seed), roughness: 1, bumpScale: 0.9, clearcoat: 0.45, clearcoatRoughness: 0.12,
    // Le « sheen » rouge imite la lumière qui traverse la peau au bord de l'ombre.
    sheen: 0.7, sheenColor: new THREE.Color('#ff3a12'), sheenRoughness: 0.55,
  })
  const body = new THREE.Mesh(makeTomatoGeometry(seed, L, R), mat)
  body.castShadow = body.receiveShadow = true
  group.add(body)
  if (withCalyx) {
    const rnd = mulberry32(seed + 3)
    const green = new THREE.MeshStandardMaterial({ color: '#4a5a22', roughness: 0.7, side: THREE.DoubleSide })
    const topY = L * 0.5 - 0.022 * L
    const n = 5 + Math.floor(rnd() * 2)
    for (let k = 0; k < n; k++) {
      // Longueur et retombée calées sur l'épaule de la tomate : le calice épouse la peau.
      const sep = new THREE.Mesh(makeSepalGeometry(0.13 + rnd() * 0.04, 0.075, 1.15 + rnd() * 0.25, seed * 7 + k), green)
      sep.rotation.y = (k / n) * Math.PI * 2 + rnd() * 0.3
      sep.position.y = topY + 0.006
      sep.castShadow = true
      group.add(sep)
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.09, 12), new THREE.MeshStandardMaterial({ color: '#5b5a2a', roughness: 0.75 }))
    stem.position.y = topY + 0.04
    stem.rotation.z = (rnd() - 0.5) * 0.6
    stem.castShadow = true
    group.add(stem)
  }
  return group
}

function scenePomodori(scene: THREE.Scene): StillSpec {
  const { D } = makeLedge(scene, 101, 10, 2.4)
  makeWall(scene, 102, -D / 2)
  // Un tas : quatre tomates couchées qui se touchent, une posée dessus, une debout au fond,
  // une à l'écart sur le devant, près du bord. Le calice n'est resté que sur trois d'entre
  // elles. x, z, rotation autour de y, inclinaison, graine, calice.
  const lying: [number, number, number, number, number, boolean][] = [
    [-0.5, 0.25, 0.25, 1.5, 11, true],
    [0.04, 0.4, -0.45, 1.57, 12, false],
    [-0.32, -0.22, 1.15, 1.6, 13, false],
    [0.42, -0.12, 0.95, 1.52, 14, false],
    [1.02, 0.86, -1.25, 1.55, 17, true],
  ]
  for (const [x, z, ry, tilt, s, calyx] of lying) {
    const t = makeTomato(s, 0.8, 0.19, calyx)
    t.rotation.set(0, ry, tilt)
    t.position.set(x, 0, z)
    restOn(t, 0, t.children[0])
    scene.add(t)
    contactShadow(scene, x, z, 0.36, 0.16, ry - Math.PI / 2, 0.75)
  }
  const up = makeTomato(15, 0.84, 0.2)
  up.position.set(0.8, 0, -0.38)
  up.rotation.set(0.1, 0.6, -0.14)
  restOn(up, 0, up.children[0])
  scene.add(up)
  contactShadow(scene, 0.86, -0.36, 0.2, 0.2, 0, 0.8)
  const top = makeTomato(16, 0.78, 0.19, false)
  top.rotation.set(0.25, 0.75, 1.3)
  top.position.set(-0.2, 0.33, 0.08)
  scene.add(top)

  const key = keyLight([-3.8, 7, 3.2], [0.1, 0.2, 0.2], 520, 0.3)
  scene.add(key, key.target)
  // Lumière rasante sur le mur : la trouée claire en diagonale des fonds du Caravage.
  const wash = new THREE.SpotLight('#ffcf9a', 90, 0, 0.5, 1, 2)
  wash.position.set(-4.5, 5.5, 2.5)
  wash.target.position.set(-0.6, 1.6, -D / 2)
  scene.add(wash, wash.target)
  const fill = new THREE.PointLight('#6e4c36', 1.2, 0, 2)
  fill.position.set(4.5, 1.2, 6)
  scene.add(fill)
  return {
    camera: { fov: 23, pos: [0.35, 0.95, 6.8], target: [0.15, 0.6, 0.2], aperture: 0.06 },
    lights: [{ light: key, jitter: 0.8 }, { light: wash, jitter: 0.6 }, { light: fill, jitter: 0.3 }],
    background: '#0a0705', exposure: 1.0, envIntensity: 0.07, vignette: 0.6, grain: 6,
  }
}

// ---------------------------------------------------------------------------------------
// Vino : bouteille de rouge (verre vert sombre, étiquette de la maison), verre rempli au tiers,
// bouchon taché de vin.

/** Environnement de reflets : pièce sombre, une grande fenêtre chaude en haut à gauche
 *  (la même direction que la lumière principale), un rebond brun en bas. */
function makeWindowEnv() {
  const env = new THREE.Scene()
  env.background = new THREE.Color('#050403')
  const glow = (w: number, h: number, color: string, k: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, 1, 0)
    env.add(m)
  }
  glow(5, 7, '#ffd7a6', 5, [-7, 6, 5])
  glow(10, 3, '#5a4433', 0.5, [0, -3, 4])
  return env
}

/** Profil lissé (Catmull-Rom) pour un tour (LatheGeometry). */
function smoothProfile(pts: [number, number][], n: number) {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)))
  return curve.getSpacedPoints(n)
}

function labelTexture() {
  const w = 1200, h = 560
  const c = canvas(w, h)
  const g = c.getContext('2d')!
  const n3 = makeNoise3D(404)
  const img = g.createImageData(w, h)
  const paper = hex('#e9dfc8'), aged = hex('#cdbd9b')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const a = smoothstep(0.1, 0.7, fbm3(n3, i / 260, j / 260, 0.5, 4)) * 0.5
      const edge = Math.max(smoothstep(0.9, 1, Math.abs(i / w - 0.5) * 2), smoothstep(0.86, 1, Math.abs(j / h - 0.5) * 2)) * 0.6
      const col = lerp3(paper, aged, Math.min(1, a + edge))
      const k = (j * w + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  const ink = '#2a1f1a', red = '#8f1d16'
  g.strokeStyle = ink
  g.lineWidth = 3
  g.strokeRect(150, 40, w - 300, h - 80)
  g.lineWidth = 1.2
  g.strokeRect(162, 52, w - 324, h - 104)
  // L'arche du four, comme le logo du site.
  g.strokeStyle = red
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(w / 2 - 34, 168); g.lineTo(w / 2 - 34, 128); g.arc(w / 2, 128, 34, Math.PI, 0); g.lineTo(w / 2 + 34, 168)
  g.stroke()
  g.fillStyle = red
  g.beginPath(); g.ellipse(w / 2, 156, 9, 13, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = ink
  g.textAlign = 'center'
  g.font = '500 112px "Bodoni Moda Variable"'
  g.fillText('FORNO NERO', w / 2, 300)
  g.fillRect(w / 2 - 160, 334, 320, 2)
  g.font = 'italic 400 54px "Bodoni Moda Variable"'
  g.fillText('Vino rosso della casa', w / 2, 412)
  g.font = '500 30px "Bodoni Moda Variable"'
  g.fillText('B U D A P E S T', w / 2, 478)
  return tex(c, true)
}

function corkTextures(seed: number, stained: boolean) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const make = (w: number, h: number, end: boolean) => {
    const c = canvas(w, h)
    const g = c.getContext('2d')!
    const img = g.createImageData(w, h)
    const base = hex('#a98256'), dark = hex('#765836'), wine = hex('#5a1630')
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let col = lerp3(base, dark, smoothstep(-0.1, 0.5, fbm3(n3, i / 40, j / 40, end ? 3 : 0, 4)) * 0.6)
        if (end && stained) {
          const d = Math.hypot(i / w - 0.5, j / h - 0.5) * 2
          const st = 1 - smoothstep(0.55, 0.95, d + fbm3(n3, i / 30, j / 30, 9, 3) * 0.35)
          col = lerp3(col, wine, st * 0.92)
        }
        const k = (j * w + i) * 4
        img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
      }
    }
    g.putImageData(img, 0, 0)
    // Lenticelles : petits trous sombres du liège.
    for (let k = 0; k < (end ? 70 : 260); k++) {
      g.fillStyle = `rgba(60,38,20,${0.4 + rnd() * 0.4})`
      g.beginPath()
      g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 3, end ? 1 + rnd() * 3 : 0.8 + rnd() * 1.4, 0, 0, Math.PI * 2)
      g.fill()
    }
    return tex(c, true)
  }
  return { side: make(512, 256, false), end: make(256, 256, true) }
}

function sceneVino(scene: THREE.Scene): StillSpec {
  const { D } = makeLedge(scene, 111, 10, 2.4)
  makeWall(scene, 112, -D / 2)

  // Bouteille (bordelaise) : verre vert très sombre, plein de vin jusqu'au col.
  const bottleProfile = smoothProfile([
    [0.001, 0.05], [0.2, 0.025], [0.33, 0.004], [0.366, 0.04], [0.37, 0.2], [0.37, 1.0], [0.37, 1.92],
    [0.355, 2.08], [0.3, 2.2], [0.21, 2.31], [0.155, 2.42], [0.135, 2.56], [0.13, 2.84],
    [0.152, 2.87], [0.152, 2.96], [0.13, 3.0], [0.001, 3.0],
  ], 220)
  const glassGreen = new THREE.MeshPhysicalMaterial({
    color: '#cfe3cf', transmission: 1, roughness: 0.05, ior: 1.5, thickness: 0.6,
    attenuationColor: new THREE.Color('#123a18'), attenuationDistance: 0.22, specularIntensity: 1,
  })
  glassGreen.userData.envBoost = 1.4
  const bottle = new THREE.Group()
  const bottleMesh = new THREE.Mesh(new THREE.LatheGeometry(bottleProfile, 128), glassGreen)
  bottleMesh.castShadow = true
  // Le vin suit le profil de la bouteille, en retrait (une spline à part déborderait du verre).
  const winePts = [
    new THREE.Vector2(0.001, 0.08),
    ...bottleProfile.filter((p) => p.y > 0.08 && p.y < 2.2 && p.x > 0.05).map((p) => new THREE.Vector2(p.x * 0.93, p.y)),
    new THREE.Vector2(0.001, 2.2),
  ]
  const wineInside = new THREE.Mesh(
    new THREE.LatheGeometry(winePts, 64),
    new THREE.MeshStandardMaterial({ color: '#0d0306', roughness: 0.35 }),
  )
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3735, 0.3735, 0.86, 96, 1, true, -1.0, 2.0),
    new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.85 }),
  )
  label.position.y = 1.18
  label.castShadow = true
  bottle.add(bottleMesh, wineInside, label)
  bottle.position.set(-0.5, 0, -0.32)
  bottle.rotation.y = 0.22
  scene.add(bottle)
  contactShadow(scene, -0.5, -0.32, 0.5, 0.5, 0, 0.55)

  // Verre à vin : paroi fine (profil aller-retour), vin au tiers.
  const outerBowl = smoothProfile([[0.05, 0.86], [0.12, 0.92], [0.24, 1.0], [0.33, 1.12], [0.38, 1.3], [0.375, 1.5], [0.35, 1.7], [0.33, 1.84]], 60)
  const innerBowl = smoothProfile([[0.322, 1.845], [0.34, 1.7], [0.366, 1.5], [0.37, 1.3], [0.32, 1.13], [0.23, 1.015], [0.11, 0.94], [0.04, 0.906], [0.001, 0.9]], 60)
  const foot: [number, number][] = [[0.001, 0], [0.34, 0], [0.355, 0.006], [0.35, 0.016], [0.25, 0.03], [0.09, 0.05], [0.045, 0.08], [0.032, 0.14], [0.028, 0.5], [0.031, 0.74], [0.04, 0.82]]
  const glassProfile = [...foot.map(([r, y]) => new THREE.Vector2(r, y)), ...outerBowl, ...innerBowl]
  const clear = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 1, roughness: 0.02, ior: 1.5, thickness: 0.04, specularIntensity: 1,
  })
  clear.userData.envBoost = 1.8
  const glass = new THREE.Group()
  const glassMesh = new THREE.Mesh(new THREE.LatheGeometry(glassProfile, 128), clear)
  glassMesh.castShadow = true
  const fill = 1.2
  const pourPts = innerBowl.filter((p) => p.y <= fill).map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.004), p.y)).reverse()
  const rTop = pourPts.length ? pourPts[pourPts.length - 1].x : 0.3
  pourPts.push(new THREE.Vector2(rTop + 0.004, fill), new THREE.Vector2(0.001, fill))
  const wineMat = new THREE.MeshPhysicalMaterial({
    color: '#3a0611', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03,
    sheen: 1, sheenColor: new THREE.Color('#b3142e'), sheenRoughness: 0.35,
  })
  wineMat.userData.envBoost = 1.2
  const wine = new THREE.Mesh(new THREE.LatheGeometry(pourPts, 96), wineMat)
  glass.add(glassMesh, wine)
  glass.position.set(0.6, 0, 0.32)
  scene.add(glass)
  contactShadow(scene, 0.6, 0.32, 0.4, 0.4, 0, 0.35)

  // Bouchon couché, le bout taché vers nous.
  const ct = corkTextures(121, true)
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.44, 48), [
    new THREE.MeshStandardMaterial({ map: ct.side, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: ct.end, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ map: corkTextures(122, false).end, roughness: 0.9 }),
  ])
  cork.rotation.set(0, -0.75, Math.PI / 2, 'YXZ')
  cork.position.set(0.0, 0.115, 0.95)
  cork.castShadow = cork.receiveShadow = true
  scene.add(cork)
  contactShadow(scene, 0.0, 0.95, 0.26, 0.1, 0.75, 0.6)

  const key = keyLight([-3.6, 7.2, 3.8], [0, 1.1, 0], 640, 0.4)
  scene.add(key, key.target)
  const wash = new THREE.SpotLight('#ffcf9a', 70, 0, 0.45, 1, 2)
  wash.position.set(-4.5, 6, 2.5)
  wash.target.position.set(0.4, 2.6, -D / 2)
  scene.add(wash, wash.target)
  const fillL = new THREE.PointLight('#6e4c36', 1.4, 0, 2)
  fillL.position.set(4.5, 1.6, 6)
  scene.add(fillL)
  return {
    camera: { fov: 27, pos: [0.15, 1.55, 8.6], target: [0, 1.32, 0.1], aperture: 0.05 },
    lights: [{ light: key, jitter: 0.8 }, { light: wash, jitter: 0.6 }, { light: fillL, jitter: 0.3 }],
    background: '#0a0705', exposure: 1.0, envIntensity: 0.25, vignette: 0.6, grain: 6,
    env: makeWindowEnv(),
  }
}

// ---------------------------------------------------------------------------------------
// Limoni : citrons de la côte amalfitaine, l'un coupé en deux, feuilles vernissées.

function makeLemonGeometry(seed: number, L: number, R: number, half = false) {
  const g = new THREE.SphereGeometry(1, 128, 96, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI)
  const n3 = makeNoise3D(seed)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i)
    const phi = Math.atan2(z0, x0)
    let r = Math.sqrt(Math.max(0, 1 - y0 * y0))
    r *= 1 + 0.04 * fbm3(n3, x0 * 1.2, y0 * 1.2, z0 * 1.2, 2)
    let y = y0 * L * 0.5
    // Mamelons aux deux bouts, plus marqué du côté de la fleur (y < 0).
    const a = Math.abs(y0)
    const tipK = y0 < 0 ? 0.13 : 0.07
    y += Math.sign(y0) * tipK * L * Math.pow(smoothstep(0.8, 1, a), 2)
    r *= 1 - 0.25 * smoothstep(0.75, 1, a)
    pos.setXYZ(i, Math.cos(phi) * r * R, y, Math.sin(phi) * r * R)
  }
  g.computeVertexNormals()
  return g
}

function lemonPeelTextures(seed: number) {
  const w = 1024, h = 768
  const n3 = makeNoise3D(seed)
  const cC = canvas(w, h), bC = canvas(w, h), rC = canvas(w, h)
  const cx = cC.getContext('2d')!, bx = bC.getContext('2d')!, rx = rC.getContext('2d')!
  const ci = cx.createImageData(w, h), bi = bx.createImageData(w, h), ri = rx.createImageData(w, h)
  const yellow = hex('#e9bb16'), deep = hex('#d29a0b'), pale = hex('#f2d24a'), green = hex('#9a9a2e')
  for (let j = 0; j < h; j++) {
    const th = (j / (h - 1)) * Math.PI
    for (let i = 0; i < w; i++) {
      const ph = (i / w) * Math.PI * 2
      const dx = -Math.cos(ph) * Math.sin(th), dy = Math.cos(th), dz = Math.sin(ph) * Math.sin(th)
      let col = lerp3(yellow, deep, smoothstep(-0.1, 0.5, fbm3(n3, dx * 1.8, dy * 1.8, dz * 1.8, 3)) * 0.6)
      col = lerp3(col, pale, smoothstep(0.2, 0.6, fbm3(n3, dx * 4 + 3, dy * 4, dz * 4, 3)) * 0.35)
      col = lerp3(col, green, smoothstep(0.9, 0.99, dy) * 0.55)
      // Glandes à huile : petits creux serrés sur toute la peau.
      const cell = n3(dx * 95, dy * 95, dz * 95) * 0.6 + n3(dx * 190, dy * 190, dz * 190) * 0.4
      const pit = smoothstep(0.08, 0.42, cell)
      const k = (j * w + i) * 4
      col = lerp3(col, deep, pit * 0.18)
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const b = (0.62 - pit * 0.3 + fbm3(n3, dx * 12, dy * 12, dz * 12, 2) * 0.08) * 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
      const rr = (0.38 + pit * 0.2) * 255
      ri.data[k] = rr; ri.data[k + 1] = rr; ri.data[k + 2] = rr; ri.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0); rx.putImageData(ri, 0, 0)
  return { map: tex(cC, true), bumpMap: tex(bC, false), roughnessMap: tex(rC, false) }
}

/** Tranche de citron : zeste, peau blanche, dix quartiers de pulpe, cœur, pépins. */
function lemonCutTextures(seed: number) {
  const S = 1024
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const cC = canvas(S, S), bC = canvas(S, S)
  const cx = cC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(S, S), bi = bx.createImageData(S, S)
  const zest = hex('#e2b012'), pith = hex('#efe6c8'), pulp = hex('#e6be2a'), pulpDeep = hex('#c99512'), mem = hex('#f3e9c4')
  const SEG = 10
  const rot = rnd() * 6.28
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const x = (i / S) * 2 - 1, y = (j / S) * 2 - 1
      const r = Math.hypot(x, y)
      const a = Math.atan2(y, x) + rot
      let col: RGB = pith, b = 0.55
      if (r > 0.955) { col = zest; b = 0.6 }
      else if (r > 0.86) { col = lerp3(pith, zest, smoothstep(0.93, 0.955, r) * 0.6); b = 0.6 }
      else if (r < 0.1) { col = pith; b = 0.58 }
      else {
        const sa = ((a / (Math.PI * 2)) * SEG) % 1
        const fa = Math.min(sa < 0 ? sa + 1 : sa, 1 - (sa < 0 ? sa + 1 : sa))
        const memW = 0.012 / Math.max(r, 0.15)
        if (fa < memW || r > 0.84) { col = mem; b = 0.62 }
        else {
          // Vésicules de jus : petites gouttes allongées vers le centre.
          const v = n3(r * 40, a * 7 * r * 3, 1.5) * 0.6 + n3(r * 80, a * 14 * r * 3, 4.5) * 0.4
          col = lerp3(pulp, pulpDeep, smoothstep(-0.25, 0.45, v) * 0.85)
          col = lerp3(col, mem, smoothstep(0.4, 0.6, v) * 0.45)
          b = 0.5 + v * 0.18
        }
      }
      const k = (j * S + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const bb = Math.max(0, Math.min(255, b * 255))
      bi.data[k] = bb; bi.data[k + 1] = bb; bi.data[k + 2] = bb; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  // Deux pépins.
  for (let p = 0; p < 2; p++) {
    const a = rot + (p * 3 + 1) * ((Math.PI * 2) / SEG) + Math.PI / SEG, rr = 0.32
    cx.fillStyle = '#efe2b2'
    cx.beginPath()
    cx.ellipse(S / 2 + Math.cos(a) * rr * S / 2, S / 2 + Math.sin(a) * rr * S / 2, 9, 22, a + Math.PI / 2, 0, Math.PI * 2)
    cx.fill()
  }
  return { map: tex(cC, true), bumpMap: tex(bC, false) }
}

function leafTexture(seed: number) {
  const w = 256, h = 512
  const n3 = makeNoise3D(seed)
  const c = canvas(w, h)
  const g = c.getContext('2d')!
  const img = g.createImageData(w, h)
  const dark = hex('#1d3416'), base = hex('#2d4c1f'), light = hex('#46672c')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1), v = j / (h - 1)
      const centre = 1 - Math.abs(u - 0.5) * 2
      let col = lerp3(dark, base, smoothstep(0, 0.7, centre))
      col = lerp3(col, light, smoothstep(0.1, 0.5, fbm3(n3, u * 3, v * 5, 0.2, 3)) * 0.3)
      const k = (j * w + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  g.strokeStyle = 'rgba(170,190,110,0.6)'
  g.lineWidth = 3
  g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke()
  g.lineWidth = 1.2
  g.strokeStyle = 'rgba(150,175,100,0.3)'
  for (let k = 1; k <= 9; k++) {
    const y0 = h * (0.08 + k * 0.09)
    for (const dir of [-1, 1]) {
      g.beginPath(); g.moveTo(w / 2, y0); g.quadraticCurveTo(w / 2 + dir * w * 0.2, y0 + h * 0.02, w / 2 + dir * w * 0.42, y0 + h * 0.07); g.stroke()
    }
  }
  return tex(c, true)
}

function makeLemonLeaf(len: number, seed: number) {
  const leaf = new THREE.Mesh(
    makeBasilGeometry(len, seed, 24, 10),
    new THREE.MeshPhysicalMaterial({ map: leafTexture(seed), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide }),
  )
  leaf.castShadow = leaf.receiveShadow = true
  return leaf
}

function sceneLimoni(scene: THREE.Scene): StillSpec {
  const { D } = makeLedge(scene, 131, 10, 2.4)
  makeWall(scene, 132, -D / 2)
  const peel = (seed: number) =>
    new THREE.MeshPhysicalMaterial({ ...lemonPeelTextures(seed), roughness: 1, bumpScale: 1.1, clearcoat: 0.35, clearcoatRoughness: 0.35 })

  // Citron couché au premier plan, citron debout au fond.
  const lying = new THREE.Mesh(makeLemonGeometry(141, 0.9, 0.31), peel(141))
  lying.castShadow = lying.receiveShadow = true
  lying.rotation.set(0, -0.5, Math.PI / 2)
  lying.position.set(-0.45, 0, 0.45)
  restOn(lying)
  scene.add(lying)
  contactShadow(scene, -0.45, 0.45, 0.42, 0.2, 0.5 + Math.PI / 2, 0.75)
  const back = new THREE.Mesh(makeLemonGeometry(142, 0.95, 0.32), peel(142))
  back.castShadow = back.receiveShadow = true
  back.rotation.set(0, 1.1, Math.PI / 2 + 0.04)
  back.position.set(0.35, 0, -0.35)
  restOn(back)
  scene.add(back)
  contactShadow(scene, 0.35, -0.35, 0.42, 0.22, -1.1 + Math.PI / 2, 0.7)

  // Moitié coupée, la tranche tournée vers nous, appuyée contre le citron couché.
  const half = new THREE.Group()
  const halfPeel = new THREE.Mesh(makeLemonGeometry(143, 0.92, 0.31, true), peel(143))
  halfPeel.castShadow = halfPeel.receiveShadow = true
  const cut = lemonCutTextures(144)
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 96),
    new THREE.MeshPhysicalMaterial({ ...cut, roughness: 0.22, bumpScale: 1.2, clearcoat: 0.7, clearcoatRoughness: 0.12 }),
  )
  face.rotation.x = Math.PI / 2
  face.position.y = -0.001
  face.receiveShadow = true
  half.add(halfPeel, face)
  // La moitié est un dôme (y ≥ 0), tranche en dessous : on la bascule, tranche vers nous.
  half.rotation.set(-2.05, -0.35, 0, 'YXZ')
  half.position.set(0.55, 0, 0.62)
  restOn(half, 0, halfPeel)
  scene.add(half)
  contactShadow(scene, 0.55, 0.55, 0.3, 0.26, 0, 0.75)

  // Deux feuilles vernissées derrière le citron couché.
  const leaves: [number, number, number, number, number, number, number][] = [
    // x, y, z, rotation x, rotation y, longueur, graine
    [-0.95, 0.02, 0.2, -0.04, -1.35, 0.95, 151],
    [-0.1, 0.12, -0.62, -0.75, 0.25, 0.9, 152],
  ]
  for (const [x, y, z, rx, ry, len, seed] of leaves) {
    const leaf = makeLemonLeaf(len, seed)
    leaf.rotation.set(rx, ry, 0, 'YXZ')
    leaf.position.set(x, y, z)
    scene.add(leaf)
  }

  const key = keyLight([-3.8, 7, 2.0], [0, 0.25, 0.15], 560, 0.3)
  scene.add(key, key.target)
  const wash = new THREE.SpotLight('#ffcf9a', 70, 0, 0.45, 1, 2)
  wash.position.set(-4.5, 6, 2.5)
  wash.target.position.set(0.3, 1.8, -D / 2)
  scene.add(wash, wash.target)
  const fill = new THREE.PointLight('#6e4c36', 1.2, 0, 2)
  fill.position.set(4.5, 1.2, 6)
  scene.add(fill)
  return {
    camera: { fov: 20, pos: [0.25, 1.45, 8.6], target: [0.0, 0.63, 0.1], aperture: 0.06 },
    lights: [{ light: key, jitter: 0.8 }, { light: wash, jitter: 0.6 }, { light: fill, jitter: 0.3 }],
    background: '#0a0705', exposure: 1.0, envIntensity: 0.2, vignette: 0.6, grain: 6,
    env: makeWindowEnv(),
  }
}

// ---------------------------------------------------------------------------------------
// Formaggio : un quartier de Parmigiano (pâte grenue, croûte), une poire, le couteau en
// amande, des éclats. « Al contadino non far sapere quanto è buono il formaggio con le pere. »

/** Grille paramétrique (u, v ∈ [0,1]) → maillage. */
function gridMesh(nu: number, nv: number, at: (u: number, v: number) => [number, number, number], flip = false) {
  const positions: number[] = [], uvs: number[] = [], index: number[] = []
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const [x, y, z] = at(i / nu, j / nv)
      positions.push(x, y, z)
      uvs.push(i / nu, j / nv)
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + nu + 1
      if (flip) index.push(a, a + 1, b, a + 1, b + 1, b)
      else index.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function cheeseTextures(seed: number, w: number, h: number, rindBand: (u: number, v: number) => number) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed)
  const cC = canvas(w, h), bC = canvas(w, h)
  const cx = cC.getContext('2d')!, bx = bC.getContext('2d')!
  const ci = cx.createImageData(w, h), bi = bx.createImageData(w, h)
  const paste = hex('#e6cf96'), deep = hex('#d8b874'), near = hex('#c99a4e')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1), v = j / (h - 1)
      let col = lerp3(paste, deep, smoothstep(-0.2, 0.5, fbm3(n3, u * 6, v * 6, 0.5, 3)) * 0.5)
      col = lerp3(col, near, rindBand(u, v))
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const b = (0.5 + fbm3(n3, u * 40, v * 40, 2.5, 4) * 0.35) * 255
      bi.data[k] = b; bi.data[k + 1] = b; bi.data[k + 2] = b; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  // Cristaux de tyrosine (points blancs) et petits trous.
  for (let k = 0; k < 900; k++) {
    const x = rnd() * w, y = rnd() * h
    if (rnd() < 0.75) {
      cx.fillStyle = `rgba(250,244,225,${0.5 + rnd() * 0.4})`
      cx.beginPath(); cx.arc(x, y, 0.8 + rnd() * 1.8, 0, Math.PI * 2); cx.fill()
    } else {
      cx.fillStyle = `rgba(120,90,40,${0.35 + rnd() * 0.3})`
      cx.beginPath(); cx.arc(x, y, 0.8 + rnd() * 1.5, 0, Math.PI * 2); cx.fill()
      bx.fillStyle = 'rgba(30,30,30,0.8)'
      bx.beginPath(); bx.arc(x, y, 1 + rnd() * 1.5, 0, Math.PI * 2); bx.fill()
    }
  }
  return { map: tex(cC, true), bumpMap: tex(bC, false) }
}

function rindTextures(seed: number, w: number, h: number, dots: boolean) {
  const n3 = makeNoise3D(seed)
  const c = canvas(w, h), b = canvas(w, h)
  const cx = c.getContext('2d')!, bx = b.getContext('2d')!
  const ci = cx.createImageData(w, h), bi = bx.createImageData(w, h)
  const rind = hex('#c08f45'), dark = hex('#9c6c2a'), light = hex('#d3a85c')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1), v = j / (h - 1)
      let col = lerp3(rind, dark, smoothstep(-0.1, 0.5, fbm3(n3, u * 5, v * 5, 1.5, 4)) * 0.6)
      col = lerp3(col, light, smoothstep(0.2, 0.6, fbm3(n3, u * 11, v * 11, 4.5, 3)) * 0.3)
      const k = (j * w + i) * 4
      ci.data[k] = col[0]; ci.data[k + 1] = col[1]; ci.data[k + 2] = col[2]; ci.data[k + 3] = 255
      const bb = (0.5 + fbm3(n3, u * 30, v * 30, 7.5, 3) * 0.25) * 255
      bi.data[k] = bb; bi.data[k + 1] = bb; bi.data[k + 2] = bb; bi.data[k + 3] = 255
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0)
  if (dots) {
    // Marquage en pointillés de la croûte (motif seulement, sans texte).
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 60; k++) {
        const x = (k / 60) * w + (row % 2) * 6, y = h * (0.3 + row * 0.18)
        cx.fillStyle = 'rgba(90,60,25,0.55)'
        cx.beginPath(); cx.arc(x, y, 2.2, 0, Math.PI * 2); cx.fill()
        bx.fillStyle = 'rgba(40,40,40,0.9)'
        bx.beginPath(); bx.arc(x, y, 2.4, 0, Math.PI * 2); bx.fill()
      }
    }
  }
  return { map: tex(c, true), bumpMap: tex(b, false) }
}

function makeParmigiano(seed: number) {
  const RW = 1.3, A = 0.78, HW = 0.82
  const n3 = makeNoise3D(seed)
  const group = new THREE.Group()
  // Face coupée : relief grenu et cassé, nul sur les bords pour rester jointif.
  const crag = (r: number, h: number, salt: number) => {
    const edge = smoothstep(0, 0.07, Math.min(r, RW - r, h, HW - h))
    return (fbm3(n3, r * 4, h * 4, salt, 4) * 0.05 + Math.abs(n3(r * 9, h * 9, salt + 3)) * 0.018) * edge
  }
  const paste = (salt: number) =>
    new THREE.MeshStandardMaterial({ ...cheeseTextures(seed + salt, 1024, 640, (u, v) => smoothstep(0.86, 1, u) * 0.7 + smoothstep(0.9, 1, v) * 0.4), roughness: 0.82, bumpScale: 1.6 })
  const faceA = new THREE.Mesh(gridMesh(90, 60, (u, v) => {
    const r = u * RW, h = v * HW
    return [r, h, -crag(r, h, 1)]
  }), paste(1))
  const faceB = new THREE.Mesh(gridMesh(90, 60, (u, v) => {
    const r = u * RW, h = v * HW
    const d = crag(r, h, 9)
    return [r * Math.cos(A) - Math.sin(A) * d, h, r * Math.sin(A) + Math.cos(A) * d]
  }, true), paste(9))
  const rindMat = new THREE.MeshStandardMaterial({ ...rindTextures(seed + 2, 1024, 512, true), roughness: 0.62, bumpScale: 1.2 })
  const side = new THREE.Mesh(gridMesh(60, 30, (u, v) => {
    const th = u * A, h = v * HW
    const r = RW + 0.05 * Math.sin(Math.PI * v)
    return [r * Math.cos(th), h, r * Math.sin(th)]
  }), rindMat)
  const capMat = new THREE.MeshStandardMaterial({ ...rindTextures(seed + 4, 512, 512, false), roughness: 0.6, bumpScale: 1 })
  const top = new THREE.Mesh(gridMesh(40, 30, (u, v) => {
    const th = u * A, r = v * RW
    return [r * Math.cos(th), HW + 0.012 * Math.sin(Math.PI * v), r * Math.sin(th)]
  }, true), capMat)
  const bottom = new THREE.Mesh(gridMesh(20, 10, (u, v) => [v * RW * Math.cos(u * A), 0, v * RW * Math.sin(u * A)]), capMat)
  for (const m of [faceA, faceB, side, top, bottom]) {
    m.castShadow = m.receiveShadow = true
    group.add(m)
  }
  return group
}

function makePear(seed: number) {
  const n3 = makeNoise3D(seed)
  const profile = smoothProfile([
    [0.001, 0.02], [0.18, 0.03], [0.33, 0.12], [0.39, 0.3], [0.36, 0.5], [0.27, 0.68], [0.19, 0.84], [0.165, 0.98], [0.13, 1.08], [0.05, 1.14], [0.001, 1.15],
  ], 120)
  const g = new THREE.LatheGeometry(profile, 96)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const k = 1 + 0.05 * fbm3(n3, x * 2, y * 2, z * 2, 2)
    pos.setXYZ(i, x * k + 0.04 * y * y, y, z * k)
  }
  g.computeVertexNormals()
  const w = 1024, h = 512
  const c = canvas(w, h)
  const cx = c.getContext('2d')!
  const img = cx.createImageData(w, h)
  const green = hex('#a9a43a'), yellow = hex('#c9b84a'), russet = hex('#8a6a2c'), blush = hex('#a5452a')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / w, v = j / (h - 1)
      const ca = Math.cos(u * Math.PI * 2), sa = Math.sin(u * Math.PI * 2)
      let col = lerp3(green, yellow, smoothstep(-0.2, 0.5, fbm3(n3, ca * 2, sa * 2, v * 3, 3)) * 0.7)
      col = lerp3(col, blush, smoothstep(0.2, 0.9, sa) * 0.45 * smoothstep(0.1, 0.5, v))
      col = lerp3(col, russet, smoothstep(0.35, 0.6, fbm3(n3, ca * 6, sa * 6, v * 9 + 2, 3)) * 0.5)
      const sp = n3(ca * 60, sa * 60, v * 90)
      col = lerp3(col, russet, (sp > 0.5 ? 0.6 : 0))
      const k = (j * w + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
    }
  }
  cx.putImageData(img, 0, 0)
  const pear = new THREE.Group()
  const body = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tex(c, true), roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.4 }))
  body.castShadow = body.receiveShadow = true
  const stemCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.0, 1.12, 0), new THREE.Vector3(0.02, 1.26, 0), new THREE.Vector3(0.09, 1.34, 0.02))
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.018, 8), new THREE.MeshStandardMaterial({ color: '#4a3520', roughness: 0.8 }))
  stem.castShadow = true
  pear.add(body, stem)
  return pear
}

function makeAlmondKnife() {
  const knife = new THREE.Group()
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.12, 0.02, 0.2, 0.12, 0.42, 0)
  shape.bezierCurveTo(0.2, -0.12, 0.12, -0.02, 0, 0)
  const blade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 32 }),
    new THREE.MeshStandardMaterial({ color: '#d6d1c8', metalness: 0.85, roughness: 0.34 }),
  )
  ;(blade.material as THREE.MeshStandardMaterial).userData.envBoost = 2.6
  blade.rotation.x = -Math.PI / 2
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.05, 0.62, 24),
    new THREE.MeshStandardMaterial({ color: '#4b2c17', roughness: 0.45 }),
  )
  handle.rotation.z = Math.PI / 2
  handle.position.set(-0.33, 0.045, 0)
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.06, 20), new THREE.MeshStandardMaterial({ color: '#a8a39a', metalness: 1, roughness: 0.3 }))
  ferrule.rotation.z = Math.PI / 2
  ferrule.position.set(-0.01, 0.03, 0)
  for (const m of [blade, handle, ferrule]) {
    m.castShadow = m.receiveShadow = true
    knife.add(m)
  }
  return knife
}

function sceneFormaggio(scene: THREE.Scene): StillSpec {
  const { D } = makeLedge(scene, 161, 10, 2.4)
  makeWall(scene, 162, -D / 2)
  const wedge = makeParmigiano(171)
  // La pointe vers nous : les deux faces coupées en V, celle de gauche dans la lumière.
  wedge.rotation.y = 1.96
  wedge.position.set(-0.2, 0, 0.62)
  scene.add(wedge)
  contactShadow(scene, -0.2, -0.25, 0.45, 0.75, 0, 0.6)
  const pear = makePear(181)
  pear.position.set(1.35, 0, -0.45)
  pear.rotation.y = 2.4
  restOn(pear, 0, pear.children[0])
  scene.add(pear)
  contactShadow(scene, 1.35, -0.45, 0.4, 0.4, 0, 0.75)
  const knife = makeAlmondKnife()
  knife.rotation.set(0, 0.35, 0.1)
  knife.position.set(0.55, 0.02, 0.75)
  scene.add(knife)
  // Éclats tombés du quartier.
  const rnd = mulberry32(191)
  const crumbMat = new THREE.MeshStandardMaterial({ color: '#d9bb76', roughness: 0.85 })
  const crumbN = makeNoise3D(192)
  for (let k = 0; k < 9; k++) {
    const g = new THREE.IcosahedronGeometry(0.02 + rnd() * 0.035, 1)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const f = 1 + 0.35 * crumbN(x * 30 + k, y * 30, z * 30)
      p.setXYZ(i, x * f, y * f * 0.7, z * f)
    }
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, crumbMat)
    m.position.set(-0.75 + rnd() * 1.1, 0, 0.35 + rnd() * 0.5)
    m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3)
    restOn(m)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
  }

  const key = keyLight([-3.8, 7, 2.4], [0.2, 0.35, 0], 560, 0.34)
  scene.add(key, key.target)
  const wash = new THREE.SpotLight('#ffcf9a', 70, 0, 0.45, 1, 2)
  wash.position.set(-4.5, 6, 2.5)
  wash.target.position.set(0.3, 1.8, -D / 2)
  scene.add(wash, wash.target)
  const fill = new THREE.PointLight('#7a5a40', 40, 0, 2)
  fill.position.set(3.5, 1.5, 4.5)
  scene.add(fill)
  return {
    camera: { fov: 21, pos: [0.3, 1.7, 8.8], target: [0.2, 0.62, 0.1], aperture: 0.06 },
    lights: [{ light: key, jitter: 0.8 }, { light: wash, jitter: 0.6 }, { light: fill, jitter: 0.3 }],
    background: '#0a0705', exposure: 1.0, envIntensity: 0.2, vignette: 0.6, grain: 6,
    env: makeWindowEnv(),
  }
}

// ---------------------------------------------------------------------------------------
// Olio : burette d'huile d'olive (verre, huile dorée au tiers bas), coupelle d'olives, brin de
// romarin.

function makeOliveGeometry(seed: number, L: number, R: number) {
  const g = new THREE.SphereGeometry(1, 48, 32)
  const n3 = makeNoise3D(seed)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const k = 1 + 0.05 * n3(x * 2 + seed, y * 2, z * 2)
    pos.setXYZ(i, x * R * k, y * L * 0.5 * k * (y < 0 ? 0.95 : 1), z * R * k)
  }
  g.computeVertexNormals()
  return g
}

function makeRosemary(seed: number, len: number) {
  const rnd = mulberry32(seed)
  const group = new THREE.Group()
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(len * 0.5, 0.06, 0.04), new THREE.Vector3(len, 0.03, -0.02))
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.012, 6), new THREE.MeshStandardMaterial({ color: '#5a4a2c', roughness: 0.8 }))
  stem.castShadow = true
  group.add(stem)
  const N = 70
  const needle = new THREE.CylinderGeometry(0.004, 0.009, 1, 5)
  needle.translate(0, 0.5, 0)
  const mat = new THREE.MeshStandardMaterial({ color: '#33452a', roughness: 0.55 })
  const inst = new THREE.InstancedMesh(needle, mat, N)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3()
  for (let k = 0; k < N; k++) {
    const t = 0.08 + (k / N) * 0.9
    curve.getPoint(t, p)
    const side = k % 2 ? 1 : -1
    e.set(side * (0.9 + rnd() * 0.5), rnd() * 6.28, 0.6 + rnd() * 0.5)
    q.setFromEuler(e)
    const l = 0.12 + rnd() * 0.06 - t * 0.04
    sc.set(1, l, 1)
    m4.compose(p, q, sc)
    inst.setMatrixAt(k, m4)
  }
  inst.castShadow = true
  group.add(inst)
  return group
}

function sceneOlio(scene: THREE.Scene): StillSpec {
  const { D } = makeLedge(scene, 201, 10, 2.4)
  makeWall(scene, 202, -D / 2)

  // Burette : la partie basse est un seul volume « verre + huile », dorée ; le haut est du
  // verre clair. Bouchon de liège.
  const cruetPts = smoothProfile([
    [0.001, 0.0], [0.22, 0.004], [0.3, 0.06], [0.33, 0.25], [0.32, 0.6], [0.27, 0.9], [0.17, 1.15], [0.105, 1.38], [0.09, 1.7], [0.088, 2.05], [0.1, 2.1], [0.001, 2.1],
  ], 200)
  const FILL = 0.62
  const below = cruetPts.filter((v) => v.y <= FILL)
  const rFill = below.length ? below[below.length - 1].x : 0.32
  const oilPts = [...below, new THREE.Vector2(rFill, FILL), new THREE.Vector2(0.001, FILL)]
  const abovePts = [new THREE.Vector2(0.001, FILL), new THREE.Vector2(rFill, FILL), ...cruetPts.filter((v) => v.y > FILL)]
  const oilMat = new THREE.MeshPhysicalMaterial({
    color: '#fff3c4', transmission: 1, roughness: 0.03, ior: 1.47, thickness: 0.55,
    attenuationColor: new THREE.Color('#d4bf2c'), attenuationDistance: 0.95, specularIntensity: 1,
  })
  oilMat.userData.envBoost = 1.6
  const clearMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.03, ior: 1.5, thickness: 0.05, specularIntensity: 1 })
  clearMat.userData.envBoost = 1.8
  const cruet = new THREE.Group()
  const oil = new THREE.Mesh(new THREE.LatheGeometry(oilPts, 112), oilMat)
  const upper = new THREE.Mesh(new THREE.LatheGeometry(abovePts, 112), clearMat)
  oil.castShadow = upper.castShadow = true
  const ct = corkTextures(211, false)
  const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.26, 32), [
    new THREE.MeshStandardMaterial({ map: ct.side, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: ct.end, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: ct.end, roughness: 0.9 }),
  ])
  stopper.position.y = 2.17
  stopper.castShadow = true
  cruet.add(oil, upper, stopper)
  cruet.position.set(-0.45, 0, -0.35)
  scene.add(cruet)
  contactShadow(scene, -0.45, -0.35, 0.42, 0.42, 0, 0.5)

  // Coupelle en terre vernissée, olives vertes et noires.
  const bowlPts = smoothProfile([[0.001, 0.0], [0.2, 0.0], [0.24, 0.03], [0.42, 0.16], [0.47, 0.2], [0.455, 0.215], [0.4, 0.18], [0.2, 0.07], [0.001, 0.06]], 80)
  const glaze = new THREE.MeshPhysicalMaterial({ color: '#d9cfb8', roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 })
  glaze.userData.envBoost = 1.2
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 96), glaze)
  bowl.castShadow = bowl.receiveShadow = true
  bowl.position.set(0.55, 0, 0.35)
  scene.add(bowl)
  contactShadow(scene, 0.55, 0.35, 0.5, 0.5, 0, 0.6)
  const rnd = mulberry32(221)
  const oliveMat = (green: boolean) => {
    const m = new THREE.MeshPhysicalMaterial({
      color: green ? '#6f7a2a' : '#2a1a22', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1,
    })
    m.userData.envBoost = 1.3
    return m
  }
  const greenMat = oliveMat(true), blackMat = oliveMat(false)
  const inBowl: [number, number, number, boolean][] = [
    [0.0, 0.0, 0.0, true], [0.16, 0.02, 0.06, false], [-0.13, 0.03, 0.1, true], [0.06, 0.03, -0.15, false],
    [-0.1, 0.05, -0.1, true], [0.18, 0.06, -0.1, true], [-0.02, 0.12, 0.02, false], [0.1, 0.11, 0.08, true],
  ]
  inBowl.forEach(([x, y, z, green], k) => {
    const o = new THREE.Mesh(makeOliveGeometry(230 + k, 0.24, 0.085), green ? greenMat : blackMat)
    o.position.set(0.55 + x, 0.14 + y, 0.35 + z)
    o.rotation.set(Math.PI / 2 + (rnd() - 0.5), rnd() * 6.28, 0)
    o.castShadow = o.receiveShadow = true
    scene.add(o)
  })
  const loose: [number, number, boolean][] = [[0.05, 0.85, true], [-0.1, 1.0, false]]
  loose.forEach(([x, z, green], k) => {
    const o = new THREE.Mesh(makeOliveGeometry(250 + k, 0.24, 0.085), green ? greenMat : blackMat)
    o.rotation.set(Math.PI / 2, rnd() * 6.28, 0)
    o.position.set(x, 0, z)
    restOn(o)
    o.castShadow = o.receiveShadow = true
    scene.add(o)
    contactShadow(scene, x, z, 0.14, 0.09, rnd(), 0.7)
  })
  const rosemary = makeRosemary(261, 1.0)
  rosemary.rotation.y = 0.35
  rosemary.position.set(-0.95, 0, 0.75)
  scene.add(rosemary)

  const key = keyLight([-3.8, 7.2, 2.6], [0, 0.8, 0], 620, 0.4)
  scene.add(key, key.target)
  // Contre-jour sur le mur, juste derrière la burette : l'huile s'allume, dorée.
  const wash = new THREE.SpotLight('#ffd49e', 120, 0, 0.32, 1, 2)
  wash.position.set(-3.2, 6, 2.5)
  wash.target.position.set(-0.45, 0.9, -D / 2)
  scene.add(wash, wash.target)
  const fill = new THREE.PointLight('#7a5a40', 25, 0, 2)
  fill.position.set(3.5, 1.5, 4.5)
  scene.add(fill)
  // Petite lampe cachée derrière la burette, contre le mur : le contre-jour de photographe.
  const back = new THREE.PointLight('#ffd08a', 0.7, 0, 2)
  back.position.set(-0.45, 0.45, -0.98)
  scene.add(back)
  return {
    camera: { fov: 25, pos: [0.15, 1.6, 8.6], target: [0, 1.05, 0.1], aperture: 0.05 },
    lights: [{ light: key, jitter: 0.8 }, { light: wash, jitter: 0.6 }, { light: fill, jitter: 0.3 }],
    background: '#0a0705', exposure: 1.0, envIntensity: 0.22, vignette: 0.6, grain: 6,
    env: makeWindowEnv(),
  }
}

export const GALLERIA: Record<string, (scene: THREE.Scene) => StillSpec> = {
  pomodori: scenePomodori,
  vino: sceneVino,
  limoni: sceneLimoni,
  formaggio: sceneFormaggio,
  olio: sceneOlio,
}
