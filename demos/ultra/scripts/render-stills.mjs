// Rend les images fixes du niveau « static » (machines sans carte graphique) depuis la vraie
// scène 3D : accueil, planche éclatée, pizza sur la pelle, puis les 4 pâtes du chapitre
// « La pasta ». Fond transparent, recadrées, WebP.
// Usage (après `npm run build` puis `npx vite preview --port 4180 --strictPort`) :
//   node scripts/render-stills.mjs [url]
// Écrit public/stills/*.webp et affiche leurs dimensions (à reporter dans Sequence.tsx).
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')

const base = process.argv[2] || 'http://localhost:4180/'
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'stills')
mkdirSync(OUT, { recursive: true })
const MAX = 1400 // plus grand côté, en pixels

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
// Composition « portrait » (pizza centrée), rendue en 2× pour la netteté.
const page = await browser.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.error('pageerror:', e.message))
await page.goto(`${base}?tier=full&capture`, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 60000 })
await page.waitForTimeout(4000) // entrée de l'accueil (2,6 s)

const pos = await page.evaluate(() => {
  const top = (s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY
  const vh = window.innerHeight
  const pasta = document.querySelector('#pasta')
  const travel = pasta.offsetHeight - vh
  return {
    hero: 0, anatomy: top('.p2') + vh * 1.25, peel: top('.p3') + vh * 0.32,
    pasta: [0, 1, 2, 3].map((i) => top('#pasta') + (travel * i) / 3),
  }
})
const states = [
  ['pizza-hero', pos.hero],
  ['pizza-anatomia', pos.anatomy],
  ['pizza-pala', pos.peel],
  ...['tagliatelle', 'ravioli', 'orecchiette', 'rigatoni'].map((k, i) => [`pasta-${k}`, pos.pasta[i]]),
]

for (const [name, y] of states) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(name.startsWith('pasta') ? 3500 : 3000)
  const res = await page.evaluate(async (MAX) => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const src = document.querySelector('.gl-stage canvas')
    const w = src.width, h = src.height
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const g = c.getContext('2d')
    g.drawImage(src, 0, 0)
    const d = g.getImageData(0, 0, w, h).data
    let x0 = w, y0 = h, x1 = -1, y1 = -1
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        if (d[(yy * w + xx) * 4 + 3] > 6) {
          if (xx < x0) x0 = xx
          if (xx > x1) x1 = xx
          if (yy < y0) y0 = yy
          if (yy > y1) y1 = yy
        }
      }
    }
    if (x1 < 0) return null
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02)
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad)
    x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad)
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1
    const k = Math.min(1, MAX / Math.max(cw, ch))
    const out = document.createElement('canvas')
    out.width = Math.round(cw * k); out.height = Math.round(ch * k)
    const og = out.getContext('2d')
    og.imageSmoothingQuality = 'high'
    og.drawImage(c, x0, y0, cw, ch, 0, 0, out.width, out.height)
    return { url: out.toDataURL('image/webp', 0.86), w: out.width, h: out.height }
  }, MAX)
  if (!res) { console.error(name, ': toile vide'); continue }
  const buf = Buffer.from(res.url.split(',')[1], 'base64')
  writeFileSync(join(OUT, `${name}.webp`), buf)
  console.log(`${name}.webp  ${res.w}×${res.h}  ${(buf.length / 1024).toFixed(0)} Ko`)
}
await browser.close()
