// Rend les images de « La storia » et de la galerie depuis les scènes 3D de src/still/
// (outil de développement).
// Usage : lancer `npx vite --port 5180` dans demos/ultra, puis
//   node scripts/render-studio.mjs tempo farina brace   [--n 32] [--w 1000] [--h 1400] [--small 600] [--out public/storia]
// Écrit <scene>.webp (grand) et <scene>-<small>.webp (petit) dans le dossier de sortie.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')

const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args.splice(i, 2)[1] : d }
const n = opt('n', '32'), w = opt('w', '1000'), h = opt('h', '1400'), small = opt('small', '600')
const base = opt('base', 'http://localhost:5180/')
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, opt('out', 'public/storia'))
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
for (const scene of args) {
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
  page.on('pageerror', (e) => console.error(`[${scene}] pageerror:`, e.message))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error(`[${scene}] ${m.type()}:`, m.text()) })
  const t0 = Date.now()
  await page.goto(`${base}still.html?scene=${scene}&n=${n}&w=${w}&h=${h}&small=${small}`)
  await page.waitForFunction(() => window.__still?.done, null, { timeout: 900000, polling: 1000 })
  const res = await page.evaluate(() => window.__still)
  if (res.error) { console.error(`[${scene}]`, res.error); await page.close(); continue }
  for (const [suffix, data] of [['', res.full], [`-${small}`, res.small]]) {
    writeFileSync(join(out, `${scene}${suffix}.webp`), Buffer.from(data.split(',')[1], 'base64'))
  }
  console.log(`${scene}: ${((Date.now() - t0) / 1000).toFixed(1)} s → ${out}/${scene}.webp`)
  await page.close()
}
await browser.close()
