# DYRA – état du projet (fichier de reprise)

> À lire en entier avant toute reprise (« REPRENDRE DYRA »). Puis vérifier le code réel :
> ce fichier peut être en retard sur le dépôt. Ne jamais recommencer de zéro.
> Signal de fin de session : `[DYRA_SESSION_PAUSED — RESUME_FROM_DYRA_PROJECT_STATE.md]`

Dernière mise à jour : 2026-12-09 01:50 (Budapest) — session 1 (après le 1er contrôle visuel).

## 1. Objectif
Site premium, immersif et haut de gamme pour **DYRA – Kollagén Bár & Galéria**, lieu physique à
Budapest (1134, Klapka utca 7.). Donner envie de venir sur place : boissons au collagène, produits,
ambiance, galerie. Niveau « grande agence luxe/beauté ». Textes du site en **hongrois**.
Règles absolues de l'utilisateur : rien d'inventé (produits, prix, avis, propriétés médicales),
aucun bouton décoratif, liens réels, mobile aussi soigné que desktop, fidélité à la référence.

## 2. Direction artistique retenue
- Rose poudré / rose très clair / blanc nacré / crème / champagne + **bordeaux DYRA** (#5a0f2c,
  #7a1d3f) et un **orchidée** (#c6a2d6, rappel des chaises en velours violet du bar).
- Typos auto-hébergées (@fontsource) : **Cormorant Garamond** (logo, grands mots, italiques
  d'accent) + **Outfit** (texte, titres légers).
- Motif du **nœud** (logo DYRA, gobelets, menu) : `public/bow.svg` (à créer).
- Panneaux arrondis empilés avec un petit interstice, comme la référence.

## 3. Référence Pinterest (site « lumiel », soins capillaires) → adaptation DYRA
Image : `/mnt/project-files/dyra/reference/lumiel-pinterest.jpg` (copie de l'envoi de l'utilisateur).
Ordre des sections de la référence et leur équivalent :
1. Nav (liens gauche, logo centre, contact + pilule droite) → Menü/Rólunk/Galéria, DYRA, Kapcsolat + Foglalás.
2. Hero : grand mot serif « lumiel » + mannequin qui le chevauche, petite carte produit en bas à
   gauche, accroche + bouton en bas à droite → grand « DYRA » **dans la scène 3D**, coupe de smoothie
   3D devant (le verre réfracte les lettres), carte « Rose Elixir 2 390 Ft », « Szépség, kortyonként. ».
3. Onglets « All’ Wash’ Treat’ Style’ » + carrousel de cartes produit (+) → Mind/Smoothie/Shot/Kávé &
   matcha/Snack, cartes avec rendus 3D des vraies boissons de la carte, bouton + = détails.
   Pilule « The full routine » → « A teljes étlap » (dialogue avec toute la carte).
4. « Our philosophy » avec petites images dans le texte + photo à droite → « A filozófiánk ».
5. Grille 4 : photo | carte prune « 230° » | carte lilas | photo → intérieur | « ½ » | « +400 Ft » | gâteaux.
6. « Recommended » + grand mot « Oils » + flèches → « Ajánlatunk », mot « Smoothie/Shot/Matcha ».
7. Moodboard polaroïds « Glossy hair, slow days » → « Lassú délelőttök, ragyogó pillanatok » (= galerie).
8. Avis « Every hair type, honey shine » (4 cartes) → vrais avis Google (5,0, 17 avis).
9. « lumiel and you. Your ritual, your shine. » → « A DYRA és te. A te rituáléd, a te ragyogásod. »
10. « Two drops. All the glow. » grande photo → « Egy korty. Teljes ragyogás. »
11. Contact (Email / Instagram / Phone) + énorme logo avec produit qui le chevauche → idem.
Ajouts demandés par le brief : section collagène (#kollagen), visite + horaires + carte (#latogatas), FAQ (#gyik).

## 4. Technologies
Vite 8 + TypeScript (vanilla, pas de React : HTML statique = SEO, chargement léger) + three.js 0.187
(scène procédurale, aucune ressource 3D téléchargée) + GSAP + Lenis. Projet indépendant :
`clients/dyra/` (son propre package.json), futur projet Vercel séparé (Root Directory
`clients/dyra`), `noindex` tant que l'utilisateur/le client n'a pas validé.
Dev : `cd clients/dyra && npm i && npx vite --port 5190` → http://localhost:5190/
Build : `npm run build` ; contrôle mobile : `npm run build && npm run check:mobile`.

## 5. Architecture
```
clients/dyra/
  DYRA_PROJECT_STATE.md   ← ce fichier ; README.md = mode d'emploi + provenance des images
  index.html              ← tout le contenu (HU), sections listées au §3
  still.html + src/still.ts ← studio interne (dev seulement, pas dans le build) : rend une boisson
                             (?item=…&yaw=…&bg=7c7c7c|dadada|1)
  src/styles.css          ← tout le style (desktop, ≤1000 px, ≤760 px, ≤420 px)
  src/main.ts             ← Lenis, GSAP, onglets, carrousel, cartes +, reco, moodboard, hélice SVG,
                             FAQ, horaires « ouvert maintenant », carte au clic, menu mobile
  src/three/kit.ts        ← verres (coupe cannelée, shot, verre droit), liquides, rose, framboise,
                             mangue, pétale, DRINKS (10 boissons), buildDrink(spec, q, tint?), studio
  src/three/hero.ts       ← scène d'accueil (import dynamique depuis main.ts)
  scripts/shoot.mjs       ← capture rapide d'une page (contrôle visuel)
  scripts/render-stills.mjs + pack-renders.py ← public/renders/*.webp (boissons détourées par
                             différence sur 2 gris, vignettes -thumb, hero, hero-mobile, og.jpg)
  public/img/*.webp       ← photos réelles DYRA (voir §9) ; public/bow.svg, favicon.svg
  vercel.json             ← noindex + cache ; projet Vercel séparé (Root Directory clients/dyra)
```

## 6. Sections développées
Toutes les sections du §3 sont écrites et vues dans un navigateur (1440 px et 375 px, 9/12) :
hero 3D, carte (onglets + carrousel + « + » détails + étlap complet), philosophie, quad
(intérieur / ½ / +400 Ft / gâteaux), recommandation, collagène, moodboard, avis, rituel, bandeau,
visite (horaires, ouvert/fermé, carte au clic), FAQ (+ encart « Hívás / Instagram »), footer.

## 7. Fonctionnalités terminées
- Infos réelles (§9), photos converties, rendus des 10 boissons (verre vraiment transparent).
- Toutes les interactions de `main.ts` (testées visuellement ; à re-tester au clic avant la PR).
- Hero 3D : desktop (verre au-dessus du mot, pied devant les lettres) et portrait (mot en haut,
  verre entre 30 % et 62 % de la hauteur), repli image sans WebGL (`hero*.webp`).

## 8. Animations / 3D
- Hero : intro (mot qui monte, verre qui descend, ingrédients en cascade), flottement, parallaxe
  souris, au scroll le verre monte/tourne et les ingrédients s'écartent ; pause hors écran ;
  qualité adaptative (<40 i/s → DPR 1) ; verre teinté rose (`tint`) dans le hero seulement.
- Sections : apparitions des panneaux (batch), cascade des cartes, mots de la philosophie au scroll,
  parallaxe des photos, moodboard (profondeur au scroll + inclinaison --r gérée par GSAP, survol en
  JS), hélice SVG animée, mot géant du footer + verre. Entrée des textes du hero en CSS (`rise`).
- Leçon : un `gsap.from()` relié au scroll (ou un from + un scrub sur le même élément) restait figé
  sur l'état de départ → toujours `fromTo` avec valeurs d'arrivée explicites.

## 9. Ressources et informations vérifiées (9/12/2026)
- Adresse : 1134 Budapest, Klapka utca 7. GPS 47.5267799, 19.066716.
- Horaires (Google Maps) : lun fermé, mar-jeu 10-18, ven 10-17, sam 10-15, dim fermé.
- Tél. +36 30 901 3202, e-mail debora.art.beauty@gmail.com (page resos), réservation
  https://dyra.resos.com/booking, Instagram @dyra_kollagen_bar, Facebook 61593175890859.
- Carte (photo Google Maps ~sept. 2026) : Smoothie 2 390 Ft (Golden Glow : trópusi gyümölcsök,
  mangó ; Rose Elixir : málna, eper, mangó ; Berry Silk : erdei gyümölcsök, alma) ; Shot 1 490 Ft
  (Morning Reset : gyömbér, citrom, alma ; Perfect Skin : feketeszeder, alma, lime ; Timeless
  Beauty : cékla, alma, lime) ; Kávé : Silk Latte (arabika gomba kávé) 1 790, Caramel Dream 1 990 ;
  Snack : Crispy 3 féle 990, Dip 3 féle 1 890 ; Desszert : napi ajánlat. « Az ételek és italok
  kollagént tartalmaznak », « helyben készült termékek = ajánlott napi kollagénbevitel fele »,
  extra kollagén +400 Ft, allergènes au comptoir. Matcha (affiche) : Matcha Latte 1 790,
  Strawberry Matcha 1 990, « 100% matcha íz, 0% mellékíz ».
- Avis Google 5,0 (17) : textes réels (Tünde M., Anikó M., Kata D., Claudia Zs. utilisés, raccourcis).
  Faits issus des avis : chiens bienvenus, cosmétiques coréens, peintures aux murs.
- Collagène : Cleveland Clinic (https://my.clevelandclinic.org/health/articles/23089-collagen) :
  ~30 % des protéines du corps, production qui baisse avec l'âge. Aucune promesse santé.
- Photos (Google Maps, captures d'écran par tuiles, 600–1200 px) dans `public/img/` :
  belso-ter (intérieur), smoothie-bogyos, smoothie-rozsa, gyumolcs, kollagen-shot,
  pisztacias-sutemeny, collagen-bomb, asztal-sutemeny, humusz. **Originaux HD à demander au client.**

## 10. Problèmes rencontrés
- Instagram, Google, Facebook, CDN d'images bloqués depuis le conteneur cloud : passer par le
  navigateur de l'appareil de l'utilisateur ; images récupérées par captures d'écran.
- Stories Instagram (« Menü ») : connexion requise, non utilisées.
- Pas d'infos légales (raison sociale, adószám) : pas de page Impresszum ; à demander.
- `typescript@7` installé par défaut cassait : figé en ~6.0.2.
- Verre blanc opaque sur fond transparent (transmission three.js) → détourage par différence
  (2 rendus sur gris 0,2 / 0,7 linéaires, zone linéaire de NeutralToneMapping).
- La transmission ne voit pas les objets transparents (le mot DYRA) : accepté (le pied du verre
  ne montre pas les lettres derrière lui) ; essai alphaTest abandonné (bords crénelés).
- `[hidden]` écrasé par `display:flex` → règle globale `[hidden]{display:none!important}`.

## 11. Tâches restantes (dans l'ordre)
1. FAIT : site complet, PR #121 fusionnée par l'utilisateur le 9/12 (01 h 51, Budapest).
   L'utilisateur a créé lui-même le projet Vercel séparé (Root Directory `clients/dyra`).
2. FAIT (9/12, branche `claude/project-thread-0yubvn` repartie de main) : écran de chargement
   demandé par l'utilisateur (« on rentre, hop, le logo DYRA et un petit chargement esthétique »).
   - Balisage `#loader` juste après `<body>` (index.html) + petit CSS/JS en ligne dans le `<head>` :
     classe `js`, `?capture` → `is-loaded no-loader` (les scripts de rendu sautent l'écran),
     filet de sécurité à 8 s. Sans JavaScript : jamais affiché.
   - Styles `#loader`/`.ld-*` dans styles.css : nœud, lettres D-Y-R-A qui montent une par une,
     « Kollagén Bár & Galéria », barre fine qui se remplit ; sortie = rideau qui se lève
     (clip-path), `pointer-events:none` dès la sortie ; mouvement réduit = simple fondu.
   - main.ts : la barre suit le temps (≈ 1,7 s) sans dépasser ce qui est vraiment chargé
     (police, image du hero, première image 3D, max 2,5 s) ; durée mini 1,8 s, maxi 6 s ;
     Lenis arrêté pendant l'écran ; promesse `loaded` → entrée du menu + animation du hero
     (hero.ts : options `start` et `onFirstFrame`).
   - Vérifié : ordinateur 1440×900 et téléphone 390×844 (vidéos dans
     /mnt/project-files/dyra/apercu/chargement-*.mp4), check:mobile vert, tous les boutons OK,
     `?capture` sans écran, mouvement réduit OK, aucune erreur JS.
3. EN ATTENTE : feu vert de l'utilisateur sur l'aperçu → ouvrir une NOUVELLE PR.
4. Ensuite : photos HD + accord écrit de DYRA, infos légales (Impresszum), domaine, retrait noindex.
5. Améliorable : bords du verre crénelés en 3D direct sur téléphone (antialias coupé sur petit
   écran pour la fluidité) ; une framboise du hero s'enfonce dans le liquide.

## 12. Prochaine action exacte
Attendre le feu vert de l'utilisateur sur l'aperçu de l'écran de chargement, puis ouvrir la PR
depuis `claude/project-thread-0yubvn`. Si retouches : les faire sur la même branche, refaire l'aperçu.
