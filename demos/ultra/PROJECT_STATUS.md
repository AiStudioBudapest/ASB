# Forno Nero — démo de la formule Ultra : état du projet

> **À lire en premier à chaque reprise.** Le site n'est **pas terminé** : sont faits la
> séquence d'accueil 3D (pizza), l'histoire et la cheffe, le chapitre des pâtes 3D, la carte
> (menu filtrable), la galerie de natures mortes, la réservation et le contact (plan gravé).
> Première passe d'optimisation et tests automatiques faits. Restent l'aperçu en ligne (en
> attente du choix de l'utilisateur) et les tests sur vrais appareils. Mis à jour le
> 8 décembre 2026.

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
  capolavoro, IV La storia, V La pasta, VI La carta, VII Natura morta, VIII Il tavolo, IX Dove
  siamo) : c'est une vraie
  séquence, d'où la numérotation et le rail. Numéros centralisés dans `CH` (`src/lib/chapters.ts`) : en ajoutant un chapitre,
  changer `CH`, le rail (`Nav.tsx`) et les chiffres romains des textes (`strings.ts`).

## Technologies

Vite 8, React 19, TypeScript 6, three 0.187, @react-three/fiber 9, @react-three/drei 10,
GSAP 3.15 + ScrollTrigger (+ @gsap/react), Lenis 1.3 (souris uniquement),
@fontsource-variable (Bodoni Moda, Jost). Aucune photo : la pizza et les quatre pâtes sont
générées en code (géométries et textures procédurales, bruit de Perlin). Les seules images
(`public/stills/`) sont des rendus de cette même scène, pour les machines sans carte graphique ;
celles de l'histoire (`public/storia/`) et de la galerie (`public/galleria/`) sont rendues
depuis de petites scènes 3D écrites en code (`still.html` + `src/still/`, outil de
développement : `scripts/render-studio.mjs`). Aucune banque de photos n'est joignable depuis
l'environnement de travail : rien n'est téléchargé ni inventé.

## Architecture

```
demos/ultra/
  index.html                 meta, noindex, police préchargée
  vercel.json                projet Vercel séparé (noindex, cache des assets)
  scripts/shoot.mjs          captures de contrôle à chaque étape (voir « Reprendre »)
  scripts/render-stills.mjs  rend les images du niveau static depuis la vraie scène (?capture)
  scripts/render-studio.mjs  rend les images de l'histoire et de la galerie
                             (dev : npx vite --port 5180, voir « Reprendre »)
  still.html, src/still/     « studio » : scènes 3D des images (scenes.ts : four, farine,
                             pâtons ; galleria.ts : les 5 natures mortes ; kit.ts : outils
                             communs), rendu moyenné (flou de profondeur, ombres douces, grain) ;
                             hors build
  docs/                      analyse de la référence, direction artistique
  src/
    App.tsx                  coque : niveau de rendu, préchargement, Lenis, chapitres
    lib/tier.ts              niveau de rendu full / lite / static (+ ?tier= pour tester)
    lib/seq.ts               état partagé de la séquence (écrit par le scroll, lu par la 3D)
    lib/smoothScroll.ts      Lenis (souris), scrollToTarget, blocage pendant le chargement
    lib/chapters.ts          numéros des chapitres (CH), chapitre courant (rail, barre du haut)
    i18n/                    textes HU/EN (strings.ts) + contexte de langue
    components/              Preloader (arche qui se dessine), Nav + Rail, LabelsOverlay
                             (étiquettes HTML/SVG synchronisées sur la 3D), Cursor, Footer
    sections/Sequence.tsx    chapitres I à III + tous les ScrollTrigger de la séquence
    sections/Storia.tsx      chapitre IV : triptyque en arches + la cheffe (sur papier)
    sections/Pasta.tsx       chapitre V : les 4 pâtes (défilement horizontal épinglé)
    sections/Carta.tsx       chapitre VI : la carte (16 plats, filtre allergènes / végétarien)
    data/menu.ts             la carte : plats, prix d'exemple, allergènes (numéros UE)
    sections/Galleria.tsx    chapitre VII : 5 natures mortes sur un mur à faire glisser
    sections/Booking.tsx     chapitre VIII : réservation (formulaire réel, récapitulatif honnête)
    sections/Dove.tsx        chapitre IX : contact (adresse fictive, horaires, accès)
    sections/DoveMap.tsx     plan gravé du quartier en SVG (géométrie en mètres, voir en tête)
    three/GLStage.tsx        canvas fixe transparent, lumières, qualité
    three/StudioEnv.tsx      environnement d'éclairage (3 panneaux lumineux → carte PMREM)
    three/Pizza.tsx          la pizza : 7 couches, éclatement, tourbillon, pelle, lumières
    three/pizzaGeometry.ts   géométries (pâte, sauce, mozzarella, basilic, pelle…)
    three/Pasta.tsx          les 4 pâtes : présentation, rotation, lumières, entrée/sortie
    three/pastaGeometry.ts   tagliatelle (nid), ravioli, orecchiette, rigatoni
    three/clip.ts            plan de coupe « ligne d'écran » (la 3D s'arrête au bord d'une section)
    three/textures.ts        textures procédurales (pâte léopardée, sauce, basilic, bois, pâtes)
    three/layout.ts          position/taille de la pizza par chapitre selon l'écran
    three/Embers.tsx         braises (particules, shader additif)
    styles/                  tokens, base, app
```

Superposition : fonds des panneaux (flux normal) → canvas 3D fixe (z 1) → textes épinglés
(z 2) → étiquettes (z 3) → rail (z 9) → barre du haut (z 10) → préchargement (z 100) →
curseur (z 200). La 3D ne tourne que quand la séquence ou les pâtes sont à l'écran
(IntersectionObserver). Pizza et pâtes partagent le même canvas ; chacune est coupée par un
plan au bord de sa section (`three/clip.ts`) pour ne jamais déborder sur la section voisine.

## Fonctionnalités terminées

- Accueil (chapitre I) : titre ligne par ligne, texte, bouton « Mutasd az összetevőket »
  (fait défiler jusqu'à la planche), pizza 3D qui tourne lentement et suit la souris.
- Planche anatomique (chapitre II) : la pizza vient au centre et s'éclate en 7 couches
  (pâte, sauce San Marzano, fior di latte, parmesan, basilic, huile, sel) ; ordinateur :
  étiquettes reliées par des traits qui se dessinent ; téléphone : pastilles numérotées +
  légende ; légende lisible par les lecteurs d'écran dans tous les cas.
- Tourbillon de recomposition puis pose sur la pelle en bois (chapitre III) avec appel à
  réserver.
- L'histoire (chapitre IV, fond papier) : titre « Egy kemence, amely sosem hűl ki. », trois
  arches comme un retable (La farina, La brace au centre, Il tempo) avec leur texte ; au
  défilement, le contour de l'arche se dessine puis l'image monte dedans. La cheffe (fictive)
  Matilde Ferraro : citation en grand, biographie ; aucun visage inventé. Téléphone : arches
  l'une sous l'autre, en quinconce.
- Les pâtes (chapitre V) : défilement horizontal épinglé, 4 pâtes fraîches en 3D
  générées en code (tagliatelle en nid, ravioli à bord cranté, orecchiette, rigatoni
  cannelés), chacune avec sa région et le plat de la carte où on la retrouve ; elles tournent
  en entrant, suivent la souris, la lumière s'allume en entrant dans la section. Téléphone : la
  pâte au-dessus du texte ; téléphone en paysage : texte compact à gauche.
- La carte (chapitre VI, fond papier) : 16 plats en 4 catégories (Antipasti, Pizze, Pasta
  fresca, Dolci), noms en italien, descriptions HU/EN, prix d'exemple en forints, allergènes
  (numérotation UE : gluten, œuf, poisson, lait, fruits à coque, céleri), mentions végétarien /
  végan / épicé. Les 4 plats du chapitre des pâtes y sont. Filtre : on coche ce qu'on évite
  (6 allergènes + « seulement végétarien ») ; les plats écartés s'estompent et disent pourquoi
  (« Tartalmaz: tej »), le nombre de plats possibles est annoncé aux lecteurs d'écran,
  « Szűrés törlése » remet tout (le focus revient au premier filtre). Mention sous la carte :
  restaurant fictif, prix d'exemple, traces de gluten possibles.
- La galerie (chapitre VII « Natura morta », fond sombre) : cinq natures mortes à la manière
  baroque (tomates San Marzano, vin de la maison, citrons d'Amalfi, huile nouvelle, parmesan
  et poire), rendues depuis des scènes 3D écrites en code (`src/still/galleria.ts`) et
  accrochées à hauteurs décalées sur un mur qui défile à l'horizontale. Souris : on fait
  glisser le mur (avec élan au lâcher), une lumière chaude suit le pointeur et laisse le
  reste dans la pénombre ; boutons précédent / suivant qui centrent le tableau, barre
  d'avancement ; à droite du rail, les tableaux s'effacent dans l'ombre au lieu de passer
  sous les chiffres. Doigt et pavé tactile : défilement natif (aimanté au doigt). Clavier :
  le mur prend le focus et défile aux flèches. Chaque image a un texte alternatif et un
  cartel (titre + « 3D-jelenet rendue en code », honnête). Images WebP de 50 à 60 Ko
  (8 à 11 Ko en petite taille), chargées seulement à l'approche.
- Réservation (chapitre VIII) : date (aujourd'hui → +60 jours, fermé le lundi), créneaux (pas
  de créneau passé aujourd'hui), 1 à 8 couverts, nom, e-mail, erreurs claires,
  récapitulatif ; **dit honnêtement que c'est une démo et que rien n'a été envoyé**. Aucun
  faux bouton.
- Contact (chapitre IX « Dove siamo », fond papier) : titre « Két lépés az Andrássy úttól. »,
  adresse fictive « Forno köz 1., 1061 Budapest », horaires (mardi–dimanche 12 h–23 h, fermé
  le lundi), accès réels (M1 Opera ou Oktogon, trams 4 et 6 à l'Oktogon), et un plan gravé du
  quartier de l'Opéra dessiné en SVG : îlots hachurés, rues réelles (Andrássy út, Király utca,
  Bajcsy-Zsilinszky út, Teréz körút, Liszt Ferenc tér, Oktogon, Operaház, stations M1), la
  Forno köz inventée et l'enseigne (l'arche du logo, lueur du four), cartouche avec boussole
  (le plan est tourné : Andrássy horizontale) et échelle. Téléphone : plan recadré autour de
  la ruelle, textes du plan agrandis. Le texte dit que le restaurant et la ruelle n'existent
  pas, d'où l'absence de lien d'itinéraire ; aucune carte Google intégrée, aucun téléphone ni
  e-mail inventé. Les horaires ne sont plus répétés dans la réservation (déjà dans son texte
  d'introduction).
- Barre du haut (logo, HU/EN, « Asztalfoglalás »), rail des chapitres I–IX cliquable, lien
  d'évitement, focus visible, pied de page (mention « restaurant fictif », lien vers
  l'agence).
- Préchargement réel (polices → code 3D → première image rendue), minimum 1,1 s, filet de
  sécurité à 8 s.
- Trois niveaux de rendu : full (ombres, braises, DPR 2), lite (téléphone/tablette, allégé),
  static (sans WebGL ou rendu logiciel : pas de canvas ; à la place, 7 images fixes rendues
  depuis cette même scène — 3 de la pizza, 4 des pâtes, `public/stills/`, faites par
  `scripts/render-stills.mjs` avec `?capture` — chargées seulement dans ce cas ; légende
  visible ; les pâtes sont alors listées l'une sous l'autre).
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
6. Les pâtes : la rangée défile à l'horizontale pendant que la page est épinglée, chaque pâte
   fait un demi-tour en arrivant au centre, la lumière chaude monte à l'entrée de la section ;
   compteur « 1 / 4 » et repères en bas.
7. La galerie : mur glissé à la souris avec inertie, lumière qui suit le pointeur (souris
   uniquement, jamais en mouvement réduit).
8. Le plan du contact se grave au défilement (comme les arches de l'histoire) : îlots, puis
   rues, places, noms, et enfin la ruelle et l'enseigne qui s'allume. Mouvement réduit : plan
   entier d'emblée.

## Reste à faire (dans l'ordre prévu)

1. **Aperçu Vercel** : créer le projet séparé (Root Directory `demos/ultra`, framework Vite,
   sans domaine personnalisé), envoyer le lien à l'utilisateur (voir « Prochaine tâche »).
2. Tests sur vrais navigateurs et appareils (Chrome, Firefox, Safari, vrai téléphone,
   machine sans carte graphique) une fois l'aperçu en ligne.
3. Intégration dans la vitrine de l'agence (carte Ultra) : **seulement avec l'accord de
   l'utilisateur**.

## Bugs et limites connus

- Niveau static sur téléphone tenu en largeur : images petites (rare : un téléphone a presque
  toujours une carte graphique).
- Si la pizza ou une pâte change, relancer `node scripts/render-stills.mjs` (images du niveau
  static) et reporter les dimensions affichées dans `sections/Sequence.tsx` (pizza) et
  `STILL_SIZES` de `sections/Pasta.tsx` (pâtes).
- Pâtes : le nid de tagliatelle ressemble un peu à une couronne (bord frangé), les
  orecchiette à une petite coupe lisse ; crédibles mais à juger sur un vrai écran.
- Chapitre III : en hauteur (téléphone, tablette), le manche de la pelle sort par le bord droit (`peelYaw` dans `layout.ts`) ; les images du niveau static gardent l’angle ordinateur.
- Tests faits uniquement dans Chromium sans écran (rendu logiciel SwiftShader forcé avec
  `?tier=full`) : à refaire sur de vrais appareils.
- Avertissements console sans gravité : `THREE.Clock` obsolète (vient de R3F), « GPU stall »
  (SwiftShader seulement).
- La pizza est entièrement procédurale : rendu crédible mais pas photoréaliste ; à juger sur
  un vrai écran.
- Galerie : les tomates ont un reflet un peu « plastique » ; si une scène change, relancer
  le rendu (commandes dans « Reprendre ») — environ 20 s par image.
- Poids : le fichier 3D (`GLStage`, chargé seulement s'il y a une carte graphique) fait
  ~934 Ko non compressé, ~257 Ko compressé. drei `Environment` a été remplacé par
  `StudioEnv` (−20 Ko compressés, rendu identique, vérifié par captures avant/après) ; le
  reste est surtout three.js, que React Three Fiber inclut en entier (`extend(THREE)`) :
  impossible à réduire sans modifier la bibliothèque. Premier chargement : ~550 Ko
  compressés avec la 3D, ~350 Ko sans (images de repli à la place).
- Tests automatiques du 8/12 : 7 tailles (1440×900 à 320×640, paysage 740×360) × HU/EN en
  niveau static, plus full (1440), lite (390, EN) et mouvement réduit : page parcourue de
  haut en bas, aucun défilement horizontal, aucune erreur JS, dernier chapitre atteint.
  Parcours au clavier (Tab) dans un ordre logique, focus visible partout.
- Plan du contact : positions approximatives (de mémoire, recoupées par quelques
  coordonnées connues ; OpenStreetMap n'est pas joignable depuis l'environnement de travail).
  Schématique et assumé comme tel, mais à faire relire par quelqu'un qui connaît le quartier.

## Prochaine tâche précise

**Aperçu en ligne bloqué (8/12)** : le connecteur Vercel de Claude répond 403 à la création
d'un projet (pas le droit dans l'équipe ASB). Choix demandé à l'utilisateur : (1) PR qui ajoute
seulement `demos/ultra` (+ exclusion dans le `vercel.json` racine), puis il crée lui-même le
projet Vercel « forno-nero-ultra », Root Directory `demos/ultra`, comme pour pr09re55 ; (2) il
donne le droit au connecteur et Claude crée le projet depuis la branche ; (3) plus tard.
Ne pas contourner ce refus (pas d'autre outil, pas de navigateur).

En attendant : petites finitions possibles (reflet des tomates de la galerie, nid de
tagliatelle), sans toucher à ce qui est validé. Pour ajouter un chapitre plus tard : `CH`, le
rail (`Nav.tsx`) et les chiffres romains (`strings.ts`).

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
# images rendues en 3D (histoire, galerie) : serveur de dev sur 5180 d'abord
npx vite --port 5180 --strictPort &
node scripts/render-studio.mjs tempo farina brace
node scripts/render-studio.mjs pomodori limoni formaggio --w 1400 --h 1000 --small 700 --out public/galleria
node scripts/render-studio.mjs vino olio --w 1000 --h 1250 --small 600 --out public/galleria
```

- Sans carte graphique (tests automatiques), la détection choisit `static` : forcer
  `?tier=full` (le script de captures lance Chromium avec SwiftShader).
- Les réglages de composition sont dans `src/three/layout.ts` (par chapitre, portrait /
  paysage / téléphone en paysage) ; la chorégraphie dans `sections/Sequence.tsx`
  (déclencheurs) et `three/Pizza.tsx` (poses, `EXP`).
- Branche de travail : `claude/project-thread-wur9y2`. Pas de PR sans aperçu montré à
  l'utilisateur d'abord (le contrôle mobile GitHub dure ~43 min).
