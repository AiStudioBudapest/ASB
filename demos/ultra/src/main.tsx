import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices auto-hébergées (aucune requête vers Google) : Bodoni Moda (taille optique variable,
// romain et italique) et Jost. Chaque fichier ne se télécharge que si ses caractères servent.
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/bodoni-moda/opsz-italic.css'
import '@fontsource-variable/jost/wght.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/app.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
