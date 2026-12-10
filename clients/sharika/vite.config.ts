import { defineConfig } from 'vite'

// SHARIKA : projet Vite indépendant (son propre projet Vercel, Root Directory = clients/sharika).
export default defineConfig({
  server: { host: true, port: 5197 },
  preview: { port: 4197 },
  build: { target: 'es2022' },
})
