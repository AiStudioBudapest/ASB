# Forno Nero — démo de la formule Ultra : état du projet

> **À lire en premier à chaque reprise.** Le site n'est **pas terminé** : seule la première
> étape (séquence d'accueil 3D + réservation) est faite. Mis à jour le 8 décembre 2026.

## Objectif

Démo commerciale de la formule **Ultra** d'AiStudioBudapest (999 900 Ft) : le site d'un
restaurant italien haut de gamme **fictif** à Budapest, « Forno Nero » (pizzeria napolitaine
au feu de bois, pâtes fraîches). Le prospect doit voir tout de suite l'écart avec le Prémium :
vraie 3D temps réel, mise en scène cinématique au défilement, finition éditoriale. Mot d'ordre
du brief : « cinq expériences extraordinaires plutôt que cinquante animations médiocres ».

- Projet **séparé** du site de l'agence : dossier `demos/ultra`, futur projet Vercel à part
  (Root Directory `demos/ultra`, `noindex`). Ne remplace rien sur le site principal.
- Aucun déploiement sur un domaine de production ni modification DNS sans l'accord de
  l'utilisateur. L'intégration dans la vitrine de l'agence se fera seulement avec son accord.
- Textes en hongrois (par défaut) et en anglais (bouton HU/EN).

## Référence Motionsites

- Vidéo de référence : https://www.motionsites.ai/design/noodle-twirl (aperçu public de 7 s
  regardé image par image avec Claude in Chrome ; **le paywall n'a pas été contourné**, la
  vidéo complète n'a donc pas été vue).
- Analyse : [`docs/reference-analyse.md`](docs/reference-analyse.md). Les captures sont dans
  le dossier privé du projet (`/mnt/project-files/ultra-demo/reference/`) et **ne doivent
  jamais être ajoutées au dépôt** (il est public).
- Effets repris et adaptés : objet épinglé au centre pendant le défilement, déconstruction en
  couches annotées (traits qui se dessinent puis texte), tourbillon de recomposition, pose
  finale sur un support (ici la pelle à pizza), changements de fond par chapitre.

## Direction artistique

Détail complet : [`docs/direction-artistique.md`](docs/direction-artistique.md).

- Couleurs (`src/styles/tokens.css`) : bitume `#120d0a` (le four dans le noir), carta
  `#ece2cf` (planche anatomique), cinabro `#9e1c17` (rouge italien), brace `#e58a3a`
  (braises), biacca `#f2eadb` (texte clair). Contrastes vérifiés (AA/AAA).
- Typographie auto-hébergée : **Bodoni Moda** (titres, italiques éditoriales, taille optique
  variable) + **Jost** (texte). Aucune requête vers Google Fonts.
- Lumière « Caravage » : clé chaude en haut à gauche, braise rasante, ombres douces.
- Chapitres numérotés en chiffres romains (I Il fuoco, II La tavola anatomica, III Il
  capolavoro, IV Il tavolo) : c'est une vraie séquence, d'où la numérotation et le rail.

## Technologies

Vite 8, React 19, TypeScript 6, three 0.187, @react-three/fiber 9, @react-three/drei 10,
GSAP 3.15 + ScrollTrigger (+ @gsap/react), Lenis 1.3 (souris uniquement),
@fontsource-variable (Bodoni Moda, Jost). Aucune image : toute la pizza est générée en code
(géométries et textures procédurales, bruit de Perlin).

## Architecture

```
demos/ultra/
  index.html                 meta, noindex, police préchargée
  vercel.json                projet Vercel séparé (noindex, cache des assets)
  scripts/shoot.mjs          captures de contrôle à chaque étape (voir « Reprendre »)
  docs/                      analyse de la référence, direction artistique
  src/
    App.tsx                  coque : niveau de rendu, préchargement, Lenis, chapitres
    lib/tier.ts              niveau de rendu full / lite / static (+ ?tier= pour tester)
    lib/seq.ts               état partagé de la séquence (écrit par le scroll, lu par la 3D)
    lib/smoothScroll.ts      Lenis (souris), scrollToTarget, blocage pendant le chargement
    lib/chapters.ts          chapitre courant (rail, couleur de la barre du haut)
    i18n/                    textes HU/EN (strings.ts) + contexte de langue
    components/              Preloader (arche qui se dessine), Nav + Rail, LabelsOverlay
                             (étiquettes HTML/SVG synchronisées sur la 3D), Cursor, Footer
    sections/Sequence.tsx    chapitres I à III + tous les ScrollTrigger de la séquence
    sections/Booking.tsx     chapitre IV : réservation (formulaire réel, récapitulatif honnête)
    three/GLStage.tsx        canvas fixe transparent, lumières, environnement, qualité
    three/Pizza.tsx          la pizza : 7 couches, éclatement, tourbillon, pelle, lumières
    three/pizzaGeometry.ts   géométries (pâte, sauce, mozzarella, basilic, pelle…)
    three/textures.ts        textures procédurales (pâte léopardée, sauce, basilic, bois)
    three/layout.ts          position/taille de la pizza par chapitre selon l'écran
    three/Embers.tsx         braises (particules, shader additif)
    styles/                  tokens, base, app
```

Superposition : fonds des panneaux (flux normal) → canvas 3D fixe (z 1) → textes épinglés
(z 2) → étiquettes (z 3) → rail (z 9) → barre du haut (z 10) → préchargement (z 100) →
curseur (z 200). La 3D ne tourne que quand la séquence est à l'écran (IntersectionObserver).

## Fonctionnalités terminées

- Accueil (chapitre I) : titre ligne par ligne, texte, bouton « Mutasd az összetevőket »
  (fait défiler jusqu'à la planche), pizza 3D qui tourne lentement et suit la souris.
- Planche anatomique (chapitre II) : la pizza vient au centre et s'éclate en 7 couches
  (pâte, sauce San Marzano, fior di latte, parmesan, basilic, huile, sel) ; ordinateur :
  étiquettes reliées par des traits qui se dessinent ; téléphone : pastilles numérotées +
  légende ; légende lisible par les lecteurs d'écran dans tous les cas.
- Tourbillon de recomposition puis pose sur la pelle en bois (chapitre III) avec appel à
  réserver.
- Réservation (chapitre IV) : date (aujourd'hui → +60 jours, fermé le lundi), créneaux (pas
  de créneau passé aujourd'hui), 1 à 8 couverts, nom, e-mail, erreurs claires,
  récapitulatif ; **dit honnêtement que c'est une démo et que rien n'a été envoyé**. Aucun
  faux bouton.
- Barre du haut (logo, HU/EN, « Asztalfoglalás »), rail des chapitres I–IV cliquable, lien
  d'évitement, focus visible, pied de page (mention « restaurant fictif », lien vers
  l'agence).
- Préchargement réel (polices → code 3D → première image rendue), minimum 1,1 s, filet de
  sécurité à 8 s.
- Trois niveaux de rendu : full (ombres, braises, DPR 2), lite (téléphone/tablette, allégé),
  static (sans WebGL ou rendu logiciel : pas de canvas ; à la place, 3 images fixes rendues
  depuis cette même scène — `public/stills/`, faites par `scripts/render-stills.mjs` avec
  `?capture` — chargées seulement dans ce cas ; légende visible).
- Mouvement réduit respecté (états fixes, pas de texte animé, pas de Lenis ni de curseur).
- Mise en page vérifiée : ordinateur (1440×900, 1280×720), tablette (768×1024), téléphones
  (390×844, 320×640), téléphone en paysage (740×360, légende en colonne à gauche).

## Animations terminées

1. Préchargement : l'arche du four se dessine selon la progression réelle, la flamme
   s'allume.
2. Entrée de l'accueil : lignes du titre qui montent derrière leur masque, puis texte et
   bouton ; la pizza sort de l'ombre.
3. Séquence au défilement (GSAP ScrollTrigger, état amorti dans la boucle 3D, sans rendu
   React) : trajet vers le centre, éclatement en zigzag, étiquettes en cascade, disparition
   des étiquettes, tourbillon avec contrainte d'empilement (aucune couche ne traverse une
   autre), atterrissage sur la pelle, braises.
4. Lumière qui change avec les chapitres (sombre → papier → rouge), ombres adoucies.
5. Curseur personnalisé discret (anneau, souris uniquement), défilement lissé Lenis.

## Reste à faire (dans l'ordre prévu)

1. **Aperçu Vercel** : créer le projet séparé (Root Directory `demos/ultra`, framework Vite,
   sans domaine personnalisé), envoyer le lien à l'utilisateur.
2. **Notre histoire** (La storia) : section éditoriale courte.
3. **Le forme della pasta** : défilement horizontal épinglé, 4 pâtes fraîches en 3D
   (tagliatelle, ravioli, orecchiette, rigatoni).
4. **La carta viva** : menu fonctionnel (pizzas, pâtes, antipasti, desserts ; prix et
   allergènes de ce restaurant fictif).
5. **Galerie** (déplaçable à l'inertie), **Le chef**, **Contact** (adresse fictive « Forno köz
   1., 1061 Budapest », horaires, carte stylisée en SVG, pas de Google Maps intégré).
6. Optimisation : le fichier 3D fait ~1 Mo (non compressé), surtout drei `Environment` →
   n'importer que le nécessaire ; tests sur vrais navigateurs (Chrome, Firefox, Safari, vrai
   téléphone).
7. Intégration dans la vitrine de l'agence (carte Ultra) : **seulement avec l'accord de
   l'utilisateur**.

## Bugs et limites connus

- Niveau static sur téléphone tenu en largeur : images petites (rare : un téléphone a presque
  toujours une carte graphique).
- Si la pizza change, relancer `node scripts/render-stills.mjs` (images du niveau static) et
  reporter les dimensions affichées dans `sections/Sequence.tsx`.
- Chapitre III : en hauteur (téléphone, tablette), le manche de la pelle sort par le bord droit (`peelYaw` dans `layout.ts`) ; les images du niveau static gardent l’angle ordinateur.
- Tests faits uniquement dans Chromium sans écran (rendu logiciel SwiftShader forcé avec
  `?tier=full`) : à refaire sur de vrais appareils.
- Avertissements console sans gravité : `THREE.Clock` obsolète (vient de R3F), « GPU stall »
  (SwiftShader seulement).
- La pizza est entièrement procédurale : rendu crédible mais pas photoréaliste ; à juger sur
  un vrai écran.

## Prochaine tâche précise

Créer l'aperçu Vercel séparé (projet « forno-nero-ultra », Root Directory `demos/ultra`,
framework Vite, branche `claude/project-thread-wur9y2`, aucun domaine personnalisé), vérifier
la page en ligne, envoyer le lien à l'utilisateur. Ensuite : section « La storia » puis
« Le forme della pasta ».

## Reprendre le travail

```bash
cd demos/ultra
npm install
npm run dev                  # http://localhost:5173/  (ajouter ?tier=full|lite|static)
npm run build                # vérifie TypeScript puis construit dist/
npm run check:mobile         # contrôle mobile/tablette du dossier dist (script de l'agence)
npx vite preview --port 4180 --strictPort &
node scripts/shoot.mjs 1440 900 full d1440   # captures dans .shots/
node scripts/shoot.mjs 390 844 full m390
```

- Sans carte graphique (tests automatiques), la détection choisit `static` : forcer
  `?tier=full` (le script de captures lance Chromium avec SwiftShader).
- Les réglages de composition sont dans `src/three/layout.ts` (par chapitre, portrait /
  paysage / téléphone en paysage) ; la chorégraphie dans `sections/Sequence.tsx`
  (déclencheurs) et `three/Pizza.tsx` (poses, `EXP`).
- Branche de travail : `claude/project-thread-wur9y2`. Pas de PR sans aperçu montré à
  l'utilisateur d'abord (le contrôle mobile GitHub dure ~43 min).
