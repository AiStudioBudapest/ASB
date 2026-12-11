import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// SHARIKA : projet Vite indépendant (son propre projet Vercel, Root Directory = clients/sharika).
// Site à 3 pages HTML (accueil, boutique, fiche produit) qui partagent un en-tête, un pied de page et le tiroir du panier.

const root = fileURLToPath(new URL('.', import.meta.url))

/** <!--@include header--> → contenu de src/partials/header.html (une seule source pour les 3 pages). */
function partials(): Plugin {
  return {
    name: 'sharika-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--@include ([\w-]+)-->/g, (_m, name: string) =>
          readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8').trimEnd(),
        )
      },
    },
  }
}

/** /shop → shop.html et /shop/<handle> → product.html (en production : cleanUrls + rewrite de vercel.json). */
function cleanRoutes(): Plugin {
  type Req = { url?: string }
  const rewrite = (req: Req): void => {
    const [path, query] = (req.url ?? '/').split('?')
    const q = query ? `?${query}` : ''
    if (path === '/shop' || path === '/shop/') req.url = `/shop.html${q}`
    else if (/^\/shop\/[^/]+\/?$/.test(path)) req.url = `/product.html${q}`
    else if (path === '/product') req.url = `/product.html${q}`
  }
  return {
    name: 'sharika-clean-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => (rewrite(req), next()))
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => (rewrite(req), next()))
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [partials(), cleanRoutes()],
  server: { host: true, port: 5197 },
  preview: { port: 4197 },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        shop: resolve(root, 'shop.html'),
        product: resolve(root, 'product.html'),
      },
    },
  },
})
