# DYRA – version « Prestige » (formule Prémium, 349 900 Ft, sans 3D)

Un seul fichier `index.html` (CSS/JS intégrés, vanilla), **aucune 3D** (pas de three.js, pas de rendus 3D des boissons) :
navigation fixe + menu mobile, hero, étlap filtrable par onglets, philosophie, collagène, galerie avec agrandissement,
vrais avis Google, bannière, horaires avec « ouvert maintenant » (heure de Budapest), carte au clic, FAQ, réservation resos,
apparitions douces au scroll (désactivées si mouvement réduit). Photos réelles seulement (`img/`, copiées de `clients/dyra`).
**Projet Vercel séparé** à créer (Root Directory `clients/dyra-prestige`, `noindex`). Aucun build.
Contrôle : `node scripts/check-mobile.mjs --dir clients/dyra-prestige`.
