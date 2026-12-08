// Captures de contrôle de la démo Ultra, à chaque étape de la séquence.
// Usage (après `npm run build` puis `npx vite preview --port 4180 --strictPort`) :
//   node scripts/shoot.mjs [largeur] [hauteur] [tier] [préfixe] [url]
//   ex. node scripts/shoot.mjs 390 844 full m390
// Images dans demos/ultra/.shots/ (non versionné). Erreurs JS et défilement horizontal signalés.
// Playwright n'est pas une dépendance du projet : il est préinstallé dans l'environnement
// de développement cloud (sinon `npm i -D playwright` puis `npx playwright install chromium`).
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')

const W = Number(process.argv[2] || 1440)
const H = Number(process.argv[3] || 900)
const tier = process.argv[4] || 'full'
const prefix = process.argv[5] || `d${W}`
const base = process.argv[6] || 'http://localhost:4180/'
const mobile = W < 760
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '.shots')
mkdirSync(OUT, { recursive: true })

// SwiftShader : rendu WebGL logiciel, pour que la 3D tourne aussi sans carte graphique.
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console error: ${m.text()}`) })

const t0 = Date.now()
await page.goto(`${base}?tier=${tier}`, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => document.documentElement.classList.contains('is-ready'), null, { timeout: 30000 })
console.log('prêt après', Date.now() - t0, 'ms')
await page.waitForTimeout(3200)

const positions = await page.evaluate(() => {
  const top = (s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY
  const vh = window.innerHeight
  const p2 = top('.p2'), p3 = top('.p3'), bk = top('#foglalas')
  return {
    hero: 0,
    toCenter: p2 - vh * 0.45,
    explode: p2 + vh * 0.2,
    labels: p2 + vh * 1.25,
    vortexA: p2 + vh * 1.78,
    vortex: p2 + vh * 2.05,
    land: p3 + vh * 0.32,
    booking: bk,
  }
})

for (const [name, y] of Object.entries(positions)) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(name === 'hero' ? 400 : 1800)
  await page.screenshot({ path: `${OUT}/${prefix}-${name}.png` })
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (sw > 0) errors.push(`défilement horizontal de ${sw}px à « ${name} »`)
}
console.log(errors.length ? errors.join('\n') : 'aucune erreur')
await browser.close()
