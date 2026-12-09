# DYRA – Kollagén Bár & Galéria (site client)

Site vitrine en hongrois de DYRA, qui se présente comme le premier bar à collagène de Hongrie
(1134 Budapest, Klapka utca 7.).
Projet Vite + TypeScript séparé du site de l'agence : **son propre projet Vercel**, Root Directory
`clients/dyra`, `noindex` tant que le site n'est pas lancé. Reprise du travail : lire
`DYRA_PROJECT_STATE.md` (« REPRENDRE DYRA »).

## Commandes

```bash
npm ci
npm run dev            # http://localhost:5190
npm run build          # vérifie les types puis produit dist/
npm run check:mobile   # après le build : défilement horizontal, erreurs JS, champs < 16 px
node scripts/render-stills.mjs   # (serveur dev lancé) régénère public/renders/
```

## Où est quoi

- `index.html` : tout le contenu (textes, carte, horaires, avis, FAQ, données structurées).
- `src/styles.css` : mise en page (panneaux arrondis empilés, d'après la référence Pinterest).
- `src/main.ts` : défilement doux, onglets et carrousel de la carte, recommandations, moodboard,
  hélice du collagène, « ouvert maintenant » (heure de Budapest), carte Google au clic, FAQ.
- `src/three/hero.ts` : scène 3D de l'accueil (coupe de Rose Elixir devant le mot DYRA). Chargée à
  part ; sans WebGL, sur machine sans accélération graphique ou en mode économie de données, l'image
  `public/renders/hero*.webp` reste affichée.
- Écran de chargement (logo DYRA + barre fine, à chaque arrivée) : balisage `#loader` en haut
  d'`index.html`, styles `.ld-*` dans `src/styles.css`, logique en tête de la partie 3D de
  `src/main.ts` (durée 1,8 s mini, 6 s maxi). `?capture` le saute (scripts de rendu).
- `src/three/kit.ts` : verres et boissons de la carte, modélisés en code (aucun fichier 3D).
- `still.html` + `src/still.ts` : studio interne (dev seulement) pour les images des boissons.

## Images : d'où elles viennent

- `public/img/` : photos de DYRA publiées sur sa fiche Google Maps (intérieur, boissons, desserts),
  recadrées sans texte ajouté. Résolution 600–1200 px : **demander les originaux HD au client** et
  son accord écrit avant la mise en ligne (certaines photos de la fiche peuvent venir de clients).
- `public/renders/` : rendus 3D des boissons de la vraie carte (couleurs d'après les ingrédients).
  Ce sont des illustrations, pas des photos des produits, et aucun emballage n'est inventé.

## À compléter avant le lancement

- Validation des textes, prix (carte de sept. 2026) et horaires par DYRA.
- Mentions légales / Impresszum et politique de confidentialité : informations de l'entreprise
  (raison sociale, siège, numéro fiscal) inconnues, donc aucune page légale n'est publiée.
- Domaine, puis retrait du `noindex` (`index.html` et `vercel.json`).
