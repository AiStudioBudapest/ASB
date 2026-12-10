import { defineConfig } from 'vite'

// Zsebi : projet Vite indépendant (son propre projet Vercel, Root Directory = clients/zsebi).
export default defineConfig({
  server: { host: true, port: 5195 },
  preview: { port: 4195 },
  build: { target: 'es2022' },
})
