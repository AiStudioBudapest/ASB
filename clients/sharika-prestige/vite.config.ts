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

export default defineConfig({
  appType: 'mpa',
  plugins: [partials()],
  server: { host: true, port: 5197 },
  preview: { port: 4197 },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
      },
    },
  },
})
