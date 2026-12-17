// Sert le site construit (dossier out/) pour le relire en local, vidéos comprises.
// Usage : npm run build && node tools/serve.mjs   puis ouvrir http://localhost:4190
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out')
const port = Number(process.env.PORT || process.argv[2] || 4190)
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp4': 'video/mp4' }

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  let file = path.join(root, url)
  if (!file.startsWith(root)) return res.writeHead(403).end()
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!url.endsWith('/')) return res.writeHead(308, { location: url + '/' }).end()
    file = path.join(file, 'index.html')
  }
  let status = 200
  if (!fs.existsSync(file)) { status = 404; file = path.join(root, '404.html') }
  const size = fs.statSync(file).size
  const head = { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes' }
  const range = status === 200 && /bytes=(\d*)-(\d*)/.exec(req.headers.range || '')
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    if (start > end) return res.writeHead(416, { 'content-range': `bytes */${size}` }).end()
    res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 })
    return fs.createReadStream(file, { start, end }).pipe(res)
  }
  res.writeHead(status, { ...head, 'content-length': size })
  fs.createReadStream(file).pipe(res)
}).listen(port, () => console.log(`Site servi sur http://localhost:${port}`))
