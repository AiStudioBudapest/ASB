import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Démo Ultra « Forno Nero » : projet Vite indépendant (son propre package.json et son
// propre projet Vercel, Root Directory = demos/ultra). La scène 3D (three + R3F) est
// chargée par import dynamique depuis App.tsx : elle part dans un fichier séparé et ne
// bloque pas le premier affichage.
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5180 },
  preview: { port: 4180 },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
})
