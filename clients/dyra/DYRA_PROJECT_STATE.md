# DYRA – état du projet (fichier de reprise)

> À lire en entier avant toute reprise (« REPRENDRE DYRA »). Puis vérifier le code réel :
> ce fichier peut être en retard sur le dépôt. Ne jamais recommencer de zéro.
> Signal de fin de session : `[DYRA_SESSION_PAUSED — RESUME_FROM_DYRA_PROJECT_STATE.md]`

Dernière mise à jour : 2026-12-09 01:15 (Budapest) — session 1.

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
  DYRA_PROJECT_STATE.md   ← ce fichier
  index.html              ← tout le contenu (HU), sections listées au §3
  still.html + src/still.ts ← studio interne : rend une boisson (?item=…&bg=1) pour les cartes
  src/styles.css          ← tout le style (desktop, ≤1000 px, ≤760 px, ≤420 px)
  src/main.ts             ← (À ÉCRIRE) Lenis, GSAP, onglets, carrousel, cartes +, reco, moodboard,
                             hélice SVG, FAQ, horaires « ouvert maintenant », carte au clic, menu mobile
  src/three/kit.ts        ← verres (coupe cannelée, shot, verre droit), liquides, rose, framboise,
                             mangue, pétale, DRINKS (10 boissons de la carte), studioEnvironment()
  src/three/hero.ts       ← (À ÉCRIRE) scène d'accueil
  scripts/shoot.mjs       ← capture rapide d'une page (contrôle visuel)
  scripts/render-stills.mjs ← (À ÉCRIRE) rend public/renders/*.webp depuis still.html
  public/img/*.webp       ← photos réelles DYRA (voir §9)
  public/renders/         ← (À GÉNÉRER) rendus 3D des boissons + hero.webp/hero-mobile.webp + og.jpg
  vite.config.ts, tsconfig.json, package.json
```

## 6. Sections développées
HTML + CSS écrits pour toutes les sections (§3) — **pas encore vus dans un navigateur**.

## 7. Fonctionnalités terminées
- Recherche des infos réelles (§9), photos récupérées et converties.
- Kit 3D + studio de rendu (coupe, shot, verre droit, couches fondues) : testé, rendu correct.

## 8. Animations / 3D
- Fait : kit 3D procédural (`kit.ts`), environnement de studio sans HDR.
- À faire : scène hero (mot DYRA en texture derrière la coupe, framboises / mangue / pétales
  flottants, parallaxe souris, rotation au scroll, pause hors écran, qualité réduite sur mobile,
  repli image sans WebGL), animations GSAP des sections, hélice de collagène animée.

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

## 11. Tâches restantes (dans l'ordre)
1. `src/main.ts` (toutes les interactions) + `public/bow.svg` + `public/favicon.svg`.
2. `src/three/hero.ts` (scène d'accueil) branché dans main.ts (import dynamique).
3. `scripts/render-stills.mjs` → `public/renders/*.webp` (10 boissons + vignettes -thumb 300 px,
   hero.webp 1600×900, hero-mobile.webp, og.jpg).
4. Premier contrôle visuel desktop (1440) + mobile (375) avec `scripts/shoot.mjs`, corrections.
5. Animations GSAP (apparitions, parallaxe images, moodboard, mot « Smoothie »…).
6. `vercel.json` (noindex, cache), `README.md` client, `npm run check:mobile` vert.
7. Aperçu à l'utilisateur (captures) AVANT la PR (règle du projet), puis PR.

## 12. Prochaine action exacte
Écrire `src/main.ts`, puis `src/three/hero.ts`.
