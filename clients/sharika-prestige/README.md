# SHARIKA – version « Prestige » (un cran sous le site complet, sans boutique)

Demande de l'utilisateur (11/12) : le Prestige est **sans boutique** (ni panier, ni fiche produit, ni prix) et **sans écran de chargement**. Une seule page : hero, matériaux,
« Rólunk », « A réz művészete » (bento), **Kollekció** (galerie de 6 photos, prix et commande sur demande par e-mail), « Látogass el », avis Google réels, FAQ, pied de page.
Dérivé de `clients/sharika` (Vite + Lenis souris seulement, apparitions au scroll). Rien d'inventé ; cuivre jamais « or ». `noindex`.
Projet Vercel séparé à créer (Root Directory `clients/sharika-prestige`). Build : `npm run build`. Contrôle : `node ../../scripts/check-mobile.mjs --dir dist`.
