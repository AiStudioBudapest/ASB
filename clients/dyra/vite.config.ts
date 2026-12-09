import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// DYRA : projet Vite indépendant (son propre projet Vercel, Root Directory = clients/dyra).
// still.html = petit studio interne qui rend les images de la carte depuis la scène 3D.
export default defineConfig({
  server: { host: true, port: 5190 },
  preview: { port: 4190 },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { main: resolve(__dirname, 'index.html'), still: resolve(__dirname, 'still.html') } },
  },
})
