import * as THREE from 'three'
import { fbm3, makeNoise3D, mulberry32, smoothstep } from './noise'
import { profileAt } from './pizzaGeometry'

// Textures dessinées au chargement dans des <canvas> (aucune image téléchargée).

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function toTexture(c: HTMLCanvasElement, color: boolean, wrapU = true) {
  const t = new THREE.CanvasTexture(c)
  // Ligne 0 du canvas = v = 0 (début du profil, base de la feuille) : pas d'inversion.
  t.flipY = false
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = wrapU ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  t.wrapT = THREE.ClampToEdgeWrapping
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

type RGB = [number, number, number]
const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const lerp3 = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

function softSpot(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, inner: string, outer: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  g.addColorStop(0, inner)
  g.addColorStop(1, outer)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/**
 * Pâte : u = tour de la pizza, v = abscisse le long du profil (dessous → corniche → dessus).
 * Couleur (map) + relief (bump) avec les taches « léopard » typiques du four à bois.
 */
export function makeDoughTextures(w: number, h: number, seed = 11) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed * 7 + 1)
  const colorC = makeCanvas(w, h), bumpC = makeCanvas(w, h)
  const cctx = colorC.getContext('2d')!, bctx = bumpC.getContext('2d')!
  const img = cctx.createImageData(w, h), bimg = bctx.createImageData(w, h)

  const pale = hex('#e8cf9c'), golden = hex('#d9a65e'), browned = hex('#b97a3c'), bottom = hex('#c08850'), bottomDark = hex('#8f5a2c')
  const rowInfo: { r: number; y: number }[] = []
  const pt = new THREE.Vector2()
  for (let j = 0; j < h; j++) {
    profileAt(j / (h - 1), pt)
    rowInfo.push({ r: pt.x, y: pt.y })
  }

  for (let j = 0; j < h; j++) {
    const { r, y } = rowInfo[j]
    const rimTop = smoothstep(0.1, 0.2, y) * smoothstep(1.3, 1.5, r)
    const side = smoothstep(1.55, 1.7, r) * (1 - rimTop)
    const under = smoothstep(0.0, -0.015, y)
    for (let i = 0; i < w; i++) {
      const a = (i / w) * Math.PI * 2
      const cx = Math.cos(a), sx = Math.sin(a)
      const n = fbm3(n3, cx * 2.2, sx * 2.2, j / h * 6, 4)
      const fine = n3(cx * 30, sx * 30, j / h * 60)
      let col = lerp3(pale, golden, smoothstep(1.2, 1.45, r))
      col = lerp3(col, browned, rimTop * (0.55 + 0.45 * smoothstep(-0.1, 0.3, n)))
      col = lerp3(col, lerp3(golden, pale, 0.35), side * 0.6)
      col = lerp3(col, lerp3(bottom, bottomDark, smoothstep(-0.05, 0.35, n)), under)
      const shade = 1 + n * 0.16 + fine * 0.05
      const k = (j * w + i) * 4
      img.data[k] = Math.min(255, col[0] * shade)
      img.data[k + 1] = Math.min(255, col[1] * shade)
      img.data[k + 2] = Math.min(255, col[2] * shade)
      img.data[k + 3] = 255
      const b = 128 + n * 70 + fine * 22 + rimTop * 20
      bimg.data[k] = bimg.data[k + 1] = bimg.data[k + 2] = Math.max(0, Math.min(255, b))
      bimg.data[k + 3] = 255
    }
  }
  cctx.putImageData(img, 0, 0)
  bctx.putImageData(bimg, 0, 0)

  // Échelle px ↔ monde pour des taches rondes : en u, 1 px ≈ 2πr / w ; en v, ≈ longueur / h.
  const arcLen = 3.9
  const placeSpots = (count: number, vMin: number, vMax: number, rMin: number, rMax: number, dark: number) => {
    for (let s = 0; s < count; s++) {
      const v = vMin + rnd() * (vMax - vMin)
      const jy = v * (h - 1)
      const { r } = rowInfo[Math.round(jy)]
      const worldR = rMin + Math.pow(rnd(), 2.2) * (rMax - rMin)
      const ix = rnd() * w
      const rx = worldR / ((2 * Math.PI * Math.max(r, 0.3)) / w)
      const ry = worldR / (arcLen / h)
      // Couleur : centre presque noir (charbon), halo brun.
      softSpot(cctx, ix, jy, rx * 1.9, ry * 1.9, `rgba(120,70,30,${0.35 * dark})`, 'rgba(120,70,30,0)')
      softSpot(cctx, ix, jy, rx, ry, `rgba(28,16,9,${0.92 * dark})`, 'rgba(28,16,9,0)')
      // Relief : la cloque brûlée est bombée.
      softSpot(bctx, ix, jy, rx * 1.6, ry * 1.6, 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)')
      if (ix < rx * 2) {
        softSpot(cctx, ix + w, jy, rx, ry, `rgba(28,16,9,${0.92 * dark})`, 'rgba(28,16,9,0)')
      } else if (ix > w - rx * 2) {
        softSpot(cctx, ix - w, jy, rx, ry, `rgba(28,16,9,${0.92 * dark})`, 'rgba(28,16,9,0)')
      }
    }
  }
  // Repères v (voir PROFILE) : dessous ≈ 0–0,42, flanc ≈ 0,42–0,5, dessus de corniche ≈ 0,5–0,66.
  const findV = (pred: (r: number, y: number) => boolean) => {
    const vs: number[] = []
    for (let j = 0; j < h; j++) if (pred(rowInfo[j].r, rowInfo[j].y)) vs.push(j / (h - 1))
    return vs.length ? [Math.min(...vs), Math.max(...vs)] as const : ([0, 0] as const)
  }
  const [rimA, rimB] = findV((r, y) => r > 1.38 && y > 0.12)
  const [undA, undB] = findV((r, y) => y < -0.01 && r > 0.15)
  placeSpots(Math.round(w * 0.16), rimA, rimB, 0.012, 0.06, 1)
  placeSpots(Math.round(w * 0.1), undA, undB, 0.015, 0.07, 0.85)

  // Farine sur le flanc et le dessous.
  const [sideA, sideB] = findV((r, y) => r > 1.5 && y < 0.12)
  cctx.fillStyle = 'rgba(250,244,230,0.55)'
  for (let s = 0; s < w * 1.2; s++) {
    const v = rnd() < 0.5 ? sideA + rnd() * (sideB - sideA) : undA + rnd() * (undB - undA)
    const size = 0.6 + rnd() * 1.4
    cctx.globalAlpha = 0.25 + rnd() * 0.45
    cctx.fillRect(rnd() * w, v * (h - 1), size, size)
  }
  cctx.globalAlpha = 1

  return { map: toTexture(colorC, true), bump: toTexture(bumpC, false) }
}

/** Sauce San Marzano : rouge profond, pulpe plus claire, reflets d'huile. */
export function makeSauceTextures(size: number, seed = 5) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed + 99)
  const c = makeCanvas(size, size), b = makeCanvas(size, size)
  const ctx = c.getContext('2d')!, bctx = b.getContext('2d')!
  const img = ctx.createImageData(size, size), bimg = bctx.createImageData(size, size)
  const deep = hex('#7c140b'), mid = hex('#a5230f'), bright = hex('#c63a1c')
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = i / size * 7, y = j / size * 7
      const n = fbm3(n3, x, y, 0.3, 4)
      const pulp = n3(x * 4, y * 4, 2.1)
      let col = lerp3(deep, mid, smoothstep(-0.25, 0.2, n))
      col = lerp3(col, bright, smoothstep(0.25, 0.6, pulp) * 0.6)
      const k = (j * size + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
      const bv = 128 + n * 60 + pulp * 40
      bimg.data[k] = bimg.data[k + 1] = bimg.data[k + 2] = Math.max(0, Math.min(255, bv)); bimg.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  bctx.putImageData(bimg, 0, 0)
  // Quelques éclats d'huile orangés.
  for (let s = 0; s < size * 0.25; s++) {
    const x = rnd() * size, y = rnd() * size, r = 1 + rnd() * 3
    softSpot(ctx, x, y, r * 2, r * 2, 'rgba(232,140,60,0.35)', 'rgba(232,140,60,0)')
  }
  return { map: toTexture(c, true), bump: toTexture(b, false) }
}

/** Basilic : vert profond, nervure centrale et nervures latérales plus claires. */
export function makeBasilTexture(w: number, h: number, seed = 21) {
  const n3 = makeNoise3D(seed)
  const c = makeCanvas(w, h)
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const dark = hex('#1f4419'), base = hex('#2f6524'), light = hex('#4f8a35')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1), v = j / (h - 1)
      const n = fbm3(n3, u * 3, v * 6, 0.2, 3)
      const centre = 1 - Math.abs(u - 0.5) * 2
      let col = lerp3(dark, base, smoothstep(0, 0.6, centre))
      col = lerp3(col, light, smoothstep(0.1, 0.5, n) * 0.35 * centre)
      const k = (j * w + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  ctx.strokeStyle = 'rgba(160,205,120,0.55)'
  ctx.lineWidth = Math.max(1.5, w * 0.012)
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.02); ctx.lineTo(w / 2, h * 0.98); ctx.stroke()
  ctx.lineWidth = Math.max(1, w * 0.006)
  ctx.strokeStyle = 'rgba(150,195,110,0.35)'
  for (let k = 1; k <= 7; k++) {
    const y0 = h * (0.12 + k * 0.105)
    for (const dir of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(w / 2, y0)
      ctx.quadraticCurveTo(w / 2 + dir * w * 0.22, y0 + h * 0.03, w / 2 + dir * w * 0.44, y0 + h * 0.1)
      ctx.stroke()
    }
  }
  return toTexture(c, true, false)
}

/** Bois de la pelle à pizza : fil du bois, nœuds discrets, bord avant roussi. */
export function makeWoodTexture(w: number, h: number, seed = 31) {
  const n3 = makeNoise3D(seed)
  const c = makeCanvas(w, h)
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const darkW = hex('#8a5c35'), midW = hex('#ab774a'), lightW = hex('#c4925f')
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = i / w, v = j / h
      const warp = fbm3(n3, u * 2.4, v * 3, 0.7, 3) * 2.2
      const grain = Math.sin((v * 150 + warp * 7) * Math.PI) * 0.5 + 0.5
      const fine = n3(u * 80, v * 300, 1.3)
      const broad = fbm3(n3, u * 1.5, v * 5, 2.1, 2)
      let col = lerp3(midW, darkW, smoothstep(0.55, 1, grain) * 0.55)
      col = lerp3(col, lightW, smoothstep(-0.1, 0.35, broad) * 0.45)
      const scorch = smoothstep(0.7, 1, u) * smoothstep(0.1, 0.6, fbm3(n3, u * 6, v * 6, 3.3, 3) + 0.4)
      col = lerp3(col, hex('#3a2210'), scorch * 0.5)
      const shade = 1 + fine * 0.06
      const k = (j * w + i) * 4
      img.data[k] = col[0] * shade; img.data[k + 1] = col[1] * shade; img.data[k + 2] = col[2] * shade; img.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(c, true, false)
}

/** Point lumineux doux pour les braises et la farine (sprite). */
export function makeGlowSprite(size = 64) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.65)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export type PastaKind = 'egg' | 'semolina' | 'ravioli'

/**
 * Pâte fraîche : couleur (jaune d'œuf ou semoule de blé dur, son, voile de farine) + relief.
 * Le motif se raccorde dans le sens u (tour d'un tube, longueur d'un ruban). Pour les ravioli,
 * le relief porte aussi les stries de la roulette sur le bord.
 */
export function makePastaTextures(kind: PastaKind, size = 512, seed = 81) {
  const n3 = makeNoise3D(seed)
  const rnd = mulberry32(seed * 3 + 7)
  const colorC = makeCanvas(size, size), bumpC = makeCanvas(size, size)
  const cctx = colorC.getContext('2d')!, bctx = bumpC.getContext('2d')!
  const img = cctx.createImageData(size, size), bimg = bctx.createImageData(size, size)
  const semolina = kind === 'semolina'
  const c1 = hex(semolina ? '#e9d7a2' : '#ecc673'), c2 = hex(semolina ? '#d8bf84' : '#dcab52')
  const flour = hex('#fbf3e2')
  const dust = kind === 'ravioli' ? 0.55 : semolina ? 0.35 : 0.45
  const rough = semolina ? 1 : 0.6
  for (let j = 0; j < size; j++) {
    const v = j / size
    for (let i = 0; i < size; i++) {
      const u = i / size
      const cx = Math.cos(u * Math.PI * 2), sx = Math.sin(u * Math.PI * 2)
      const low = fbm3(n3, cx * 1.2, sx * 1.2, v * 3, 3) * 0.5 + 0.5
      let col = lerp3(c1, c2, smoothstep(0.25, 0.85, low))
      const f = fbm3(n3, cx * 2.2 + 5, sx * 2.2, v * 5 + 3, 4) * 0.5 + 0.5
      col = lerp3(col, flour, smoothstep(0.52, 0.82, f) * dust)
      const k = (j * size + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255
      const fine = fbm3(n3, cx * 9, sx * 9, v * 26, 3)
      const mid = fbm3(n3, cx * 3.5 + 9, sx * 3.5, v * 9, 2)
      let b = 0.5 + (fine * 0.22 + mid * 0.12) * rough
      if (kind === 'ravioli') {
        // Stries de la roulette, perpendiculaires au bord le plus proche.
        const au = Math.abs(u * 2 - 1), av = Math.abs(v * 2 - 1)
        const m = Math.max(au, av)
        const band = smoothstep(0.8, 0.86, m) * (1 - smoothstep(0.97, 1, m))
        const s = au > av ? v : u
        b += band * 0.22 * Math.cos(s * Math.PI * 2 * 30)
      }
      const g = Math.max(0, Math.min(255, b * 255))
      bimg.data[k] = g; bimg.data[k + 1] = g; bimg.data[k + 2] = g; bimg.data[k + 3] = 255
    }
  }
  cctx.putImageData(img, 0, 0)
  // Points de son (semoule) ou de jaune plus foncé (œuf).
  const specks = semolina ? 900 : 260
  for (let s = 0; s < specks; s++) {
    cctx.fillStyle = semolina ? `rgba(150, 105, 55, ${0.25 + rnd() * 0.35})` : `rgba(200, 140, 40, ${0.2 + rnd() * 0.3})`
    cctx.beginPath()
    cctx.ellipse(rnd() * size, rnd() * size, 0.5 + rnd() * 1.2, 0.4 + rnd() * 0.8, rnd() * Math.PI, 0, Math.PI * 2)
    cctx.fill()
  }
  bctx.putImageData(bimg, 0, 0)
  const map = toTexture(colorC, true)
  const bump = toTexture(bumpC, false)
  for (const t of [map, bump]) {
    t.wrapT = kind === 'ravioli' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
    if (kind === 'ravioli') t.wrapS = THREE.ClampToEdgeWrapping
  }
  return { map, bump }
}
