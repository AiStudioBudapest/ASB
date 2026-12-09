// Construit la démo Ultra (demos/ultra, projet Vite indépendant) et la place dans dist/ultra,
// pour qu'elle soit servie par le site de l'agence sous /ultra/ (même projet Vercel, pas de
// second déploiement). Lancé à la suite de « vite build » par `npm run build`.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { execSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const demo = path.join(root, 'demos/ultra')
const run = cmd => execSync(cmd, { cwd: demo, stdio: 'inherit' })

if (!existsSync(path.join(demo, 'node_modules'))) run('npm ci --no-audit --no-fund')
run('npm run build -- --base=/ultra/')

const out = path.join(root, 'dist/ultra')
rmSync(out, { recursive: true, force: true })
cpSync(path.join(demo, 'dist'), out, { recursive: true })
console.log('Démo Ultra copiée dans dist/ultra')
