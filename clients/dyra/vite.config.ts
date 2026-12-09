import { defineConfig } from 'vite'

// DYRA : projet Vite indépendant (son propre projet Vercel, Root Directory = clients/dyra).
// still.html = petit studio interne (servi seulement par `npm run dev`) qui rend les images de la
// carte depuis la scène 3D : il n'est pas publié (voir scripts/render-stills.mjs).
export default defineConfig({
  server: { host: true, port: 5190 },
  preview: { port: 4190 },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
})
