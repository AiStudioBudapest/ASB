// Capture rapide d'une page (contrôle visuel pendant le développement).
// node scripts/shoot.mjs <url> <out.png> [width] [height] [scrollY] [dpr]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const [url, out, w = 1440, h = 900, y = 0, dpr = 1] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
page.on('pageerror', (e) => console.error('pageerror:', e.message))
page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()) })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__ready === true || document.documentElement.classList.contains('is-ready'), null, { timeout: 60000 }).catch(() => console.error('pas de signal ready'))
if (+y) { await page.evaluate((y) => window.scrollTo(0, y), +y); await page.waitForTimeout(1500) }
await page.waitForTimeout(800)
await page.screenshot({ path: out })
await browser.close()
console.log('ok', out)
