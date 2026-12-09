// Génère les images statiques du site à partir des scènes 3D (aucune photo de produit inventée :
// ce sont des rendus des boissons de la carte, signalés comme tels dans le README).
//   1. lancer le serveur :  npm run dev
//   2. node scripts/render-stills.mjs [http://localhost:5190]
// Sortie : public/renders/*.webp + og.jpg (conversion et recadrage par scripts/pack-renders.py).
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.argv[2] || 'http://localhost:5190'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const raw = join(tmpdir(), 'dyra-renders')
mkdirSync(raw, { recursive: true })

const DRINKS = ['golden-glow', 'rose-elixir', 'berry-silk', 'morning-reset', 'perfect-skin', 'timeless-beauty', 'silk-latte', 'caramel-dream', 'matcha-latte', 'strawberry-matcha']
const YAW = { 'rose-elixir': 0.5, 'berry-silk': -0.2 }

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const wait = (page) => page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 })

// Boissons : 600×720 rendu en ×2 puis réduit (bords nets). Deux passes sur deux gris :
// la différence donne la transparence exacte du verre (pack-renders.py).
for (const id of DRINKS) {
  for (const bg of ['7c7c7c', 'dadada']) {
    const page = await browser.newPage({ viewport: { width: 600, height: 720 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => console.error(id, e.message))
    await page.goto(`${base}/still.html?item=${id}&yaw=${YAW[id] ?? 0.35}&bg=${bg}`, { waitUntil: 'networkidle' })
    await wait(page)
    await page.screenshot({ path: join(raw, `${id}@${bg}.png`) })
    await page.close()
  }
  console.log('boisson', id)
}

// Hero : la scène seule (textes masqués), en fin d'intro.
const HIDE = '.hero .nav,.hero-copy,.hero-chip,.scroll-cue,.hero-fallback{visibility:hidden!important}'
for (const [name, w, h, dpr] of [['hero', 1600, 900, 1], ['hero-mobile', 390, 844, 2]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })
  page.on('pageerror', (e) => console.error(name, e.message))
  await page.goto(`${base}/?gl&capture`, { waitUntil: 'networkidle' })
  await wait(page)
  await page.addStyleTag({ content: HIDE })
  await page.waitForTimeout(300)
  await page.locator('canvas.hero-canvas').screenshot({ path: join(raw, `${name}.png`) })
  await page.close()
  console.log('hero', name)
}

// Image de partage (réseaux sociaux) : le haut de page complet.
{
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(`${base}/?gl&capture`, { waitUntil: 'networkidle' })
  await wait(page)
  await page.screenshot({ path: join(raw, 'og.png') })
  await page.close()
}
await browser.close()

execFileSync('python3', [join(root, 'scripts/pack-renders.py'), raw, join(root, 'public/renders')], { stdio: 'inherit' })
