# SHARIKA Jewelry – état du projet (fichier de reprise)

> À lire en entier avant toute reprise (**« REPRENDRE SHARIKA »**). Puis vérifier le code réel : ce fichier peut
> être en retard sur le dépôt. Ne jamais recommencer de zéro.
> Signal de fin de session (limite d'usage) : `[SHARIKA_PAUSED — RESUME_FROM_PROJECT_STATE]`

Dernière mise à jour : 2026-12-10, soir (2e passe : **hero plein écran**, la vidéo EST le haut du site). Site complet,
testé, poussé sur la branche. **Feu vert de l'utilisateur reçu le 10/12 à 20 h 19 (Budapest)** : « Oui, c'est ça » sur
l'aperçu du hero plein écran → **PR ouverte** juste après (voir GitHub, §11).

## 1. Objectif et règles absolues
Site vitrine premium, cinématique, pour **SHARIKA Jewelry** (bijouterie de cuivre faits main, Budapest XIII.,
Hegedűs Gyula u. 20/B, 1136). Textes en **hongrois** (par défaut) + **anglais** (bouton HU/EN).
Règles de l'utilisateur (brief du 10/12/2026) :
- **La vidéo fournie (`Gold Rings.mp4`) est le hero, utilisée telle quelle** : aucun effet, aucun recadrage du contenu,
  aucune vitesse changée, aucun calque dessus, pas de contrôles ; logo, navigation, titre, texte et boutons sont AUTOUR.
- **Décision de l'utilisateur du 10/12 (19 h 30) : « l'animation de la vidéo doit être littéralement le site et pas une
  vidéo sur le site »** → la vidéo occupe tout le haut de la page, **bord à bord** : ni cadre, ni marge, ni liseré, ni
  ombre. (La 1re version, vidéo dans un cadre 16:9 sur page crème, a été refusée : ne pas y revenir.) **Cette 2e version
  (plein écran) a été validée par l'utilisateur le 10/12 à 20 h 19** (carte de décision, option « Oui, c'est ça »).
- Rien d'inventé : activité, horaires, prix, matières, pierres, histoire, avis. Ne jamais ajouter de prix.
- Photos réelles de la boutique d'abord ; vérifier les comptes officiels.
- Animations discrètes seulement ; responsive complet ; accessible ; SEO ; tester dans un vrai navigateur.
- Règle générale du projet : **avant toute PR longue (contrôle mobile GitHub ≈ 43 min), montrer un aperçu et attendre le
  feu vert de l'utilisateur.** Ne rien toucher dans les autres dossiers `clients/`.

## 2. État (2026-12-10, soir)
FAIT : recherche et vérification des faits (Maps, Facebook, Instagram) ; 23 photos de la boutique récupérées et
optimisées ; logo refait en vectoriel ; site complet (8 sections) en HU + EN ; **hero plein écran** (vidéo bord à bord,
menu par-dessus, texte dessous) avec fichiers dédiés téléphone ; tests navigateur (27 tailles 320→2560, tablette, mobile,
paysage, anglais, mouvement réduit, sans JS, rotation) ; contrôle `scripts/check-mobile.mjs` vert ; étape ajoutée dans
`.github/workflows/mobile-check.yml`.
RESTE : contrôle mobile de la PR (≈ 43 min) puis fusion par l'utilisateur ; créer le projet Vercel (voir §10) ; points à
confirmer avec la cliente (§7) ; remplacer la vidéo si l'utilisateur en fournit une sans marque tierce (§4).

## 3. Structure des fichiers
```
clients/sharika/
  SHARIKA_PROJECT_STATE.md   ← ce fichier        README.md ← mode d'emploi
  index.html                 ← tout le contenu HU (source de vérité), à éditer directement (plus de gabarit)
  src/main.ts                ← Lenis (souris seulement), chargeur, vidéo, menu, ancres, apparition, parallaxe,
                               piste « Kiemelt darabok », galerie équilibrée + visionneuse
  src/i18n.ts                ← dictionnaire EN (clés data-i18n / data-i18n-alt / data-i18n-aria), ?lang=, localStorage
  src/styles.css             ← tout le style (variables, sections, points de rupture 1399/1279/1000/860/640/560)
  public/media/              ← hero.mp4, hero-phone.mp4, hero-mobile.mp4, hero-poster.webp, hero-phone-poster.webp
  public/img/                ← <slug>-{640,1024,1500|1536|1080}.webp + og.jpg
  public/logo/, favicon*, apple-touch-icon.png, icon-512.png, fonts/ (Cormorant + Jost, OFL)
  vercel.json (noindex + caches)   vite.config.ts   tsconfig.json   package.json
```
Hors dépôt (projet Claude, dossier partagé `/mnt/project-files/sharika/`) : `logo/` (SVG, PNG, sources du dessin),
`photos-source/` (originaux p00–p22 + planche contact), `video-source/Gold-Rings-original.mp4`, `apercu/` (captures),
`_build-tools/` (script de redimensionnement des photos, ancien gabarit, scripts de test `tests/`).

## 4. Vidéo du hero – implémentation (ne pas « améliorer »)
**Principe : la vidéo est le site.** `.hero__frame` = pleine largeur, collé en haut de page, sous le menu ; le titre, les
boutons et les 3 repères (2022 / Kézzel / Budapest) viennent EN DESSOUS (ordre du DOM = ordre visuel, apparition au défilement
via `.rv`). Rien ne se superpose à la vidéo sauf le menu.
- `<video id="heroVideo" muted loop playsinline preload="auto" width=1920 height=1080 disablepictureinpicture
  disableremoteplayback>` : **sans `controls`, sans `autoplay`, sans attribut `poster`**. Un petit script juste après la balise
  pose le `src` ET le `poster` (même géométrie que la vidéo, donc aucun saut au démarrage), et les change si la fenêtre change
  de type (rotation, redimensionnement), en gardant la position de lecture. La lecture démarre par JS quand le chargeur disparaît.
  Sans JS : un `<noscript><style>` masque le lecteur vide et le fond du cadre (la 1re image) reste visible.
- **Fichiers** (`public/media/`) :
  - `hero.mp4` (bureau, tablette) = **copie du flux de la vidéo d'origine** (`ffmpeg -c:v copy -an -movflags +faststart`) : somme
    de contrôle des 217 images identique à l'original (`framemd5`). 1920×1080, 30 i/s, 7,2 s, 5,4 Mo.
  - `hero-phone.mp4` + `hero-phone-poster.webp` (téléphone portrait ≤ 640 px) = **bande centrale de l'original** : 928×1080, x de
    384 à 1312 (20 % → 68 % de la largeur), x264 CRF 22, 2,1 Mo ; PSNR 47,4 dB / SSIM 0,994 contre la même bande de l'original.
    C'est exactement ce que `object-fit: cover` laisserait voir sur un téléphone, mais plus net et plus léger. Elle s'arrête à
    **68 %** parce qu'au-delà l'image contient du texte incrusté (« MAKE TIME FEEL GOLDEN… ») : calée sur le bord droit, aucune
    lettre coupée n'apparaît. Commande : `ffmpeg -i Gold-Rings-original.mp4 -vf crop=928:1080:384:0 -an -c:v libx264 -preset slower
    -crf 22 -pix_fmt yuv420p -profile:v high -movflags +faststart hero-phone.mp4` (poster = image 0 de la même bande).
  - `hero-mobile.mp4` (1280×720, CRF 24, 1,5 Mo, PSNR 45 dB) : téléphone en PAYSAGE (hauteur < 520 px) ou mode économie de données
    hors portrait. Mouvement réduit : rien n'est téléchargé, seul le poster s'affiche.
  - Condition « téléphone » identique en JS (`innerWidth <= 640 && innerHeight >= innerWidth`) et en CSS
    (`(max-width: 640px) and (max-aspect-ratio: 1/1)`) : les deux doivent rester d'accord.
- **CSS** (bloc « A · Hero » de `styles.css`) :
  - Paysage : hauteur `--hh = clamp(50vw, 100svh − --dy, 56.25vw)` → 16:9 exact si l'écran est assez haut, sinon `cover` coupe
    le BAS de l'image (au plus 11 %, `object-position: 50% 0`, le haut ne bouge jamais). Portrait : `clamp(412px, 72svh, 160vw)`,
    `object-position: 20% 50%` (tablette) ou `100% 50%` (téléphone).
  - **La barre « Aurel » incrustée** : l'enregistrement contient, jusqu'à 7,6 % de sa hauteur (cartouche « Cart » ≈ y 26–78 sur
    1080), la barre d'un AUTRE site. Le menu SHARIKA, opaque, la couvre exactement ; le décalage `--dy = hauteur du menu − bas de la
    barre − 2 px` (peut être négatif) cale le bas de cette barre sur le bas du menu. Conséquence mesurée (27 tailles) : le menu ne
    cache JAMAIS la bague finale ni les cartes (marge ≥ 2 px ; la bague commence à ≈ 9 % de la hauteur). Menu : 76 px (64 px ≤ 860 px).
  - **Bord noir de l'enregistrement** : les 2–3 dernières lignes de chaque image (y 1077–1079) sont noires et la dernière colonne
    (x 1919) est assombrie — défaut de capture présent dans toutes les images de l'original. `<video>` mesure 100,5 % de la boîte
    (ancré en haut à gauche, `max-width:none`) et la boîte est en `overflow:hidden` : le bord disparaît, aucun contenu perdu. Le
    fond de secours (sans JS) utilise la même géométrie (`100.5% auto`).
  - Aucun filtre, opacité, transform, calque ni changement de vitesse sur la vidéo ; entrée = simple fondu de la boîte.
- Pause hors écran / onglet caché (`main.ts`) ; si le navigateur refuse la lecture auto, nouvel essai au premier toucher.
- **Contrôles d'intégrité** (rejouables : `cmp2.cjs`, voir §9) : rendu navigateur 1:1 de 9 images comparé à l'original décodé en
  BT.709 précis : écart moyen 0,48–0,75 niveau sur 255, PSNR 44–48 dB (arrondis de décodage) ; avec la vraie mise en page à 1920×1080
  (échelle 1,005) : 0,67–0,81 / 255, PSNR 44–47 dB. Aucune différence visible.
- ⚠ **La vidéo fournie est un enregistrement du site d'UNE AUTRE MARQUE** (« Aurel® », « Cart 0 », « Shop rings »,
  « SOLID 18K GOLD · CAST WEEKLY », « POUR THE GOLD. »…) avec du texte anglais incrusté, et elle parle d'OR alors que
  SHARIKA travaille le CUIVRE. Gardée telle quelle, comme exigé ; maintenant qu'elle occupe tout l'écran, ce texte (titres
  « POUR THE GOLD. », « HEAT TO THE GLOW. »…, bouton « Shop rings → » mort) est ce que voit le visiteur : l'utilisateur doit décider
  (§10). Sa provenance/ses droits sont inconnus : elle est publiée dans un dépôt PUBLIC.

## 5. Logo
Emblème « S » (deux anneaux entrelacés) redessiné en SVG à partir de la photo de l'enseigne (le fichier fourni,
199×47 px, n'était qu'un recadrage flou) : 4 ellipses ajustées sur la silhouette (IoU ≈ 0,96), liserés gravés, croisements
dessus/dessous. Variantes dans `public/logo/` (cuivre, cuivre foncé, ivoire, charcoal, version simple) ; PNG/ICO et
sources du tracé dans `/mnt/project-files/sharika/logo/`. Ce n'est PAS un fichier vectoriel officiel de la marque : à
remplacer si la cliente en possède un. Le mot « SHARIKA / JEWELRY » est du texte (Cormorant, espacé), pas une image.

## 6. Photos
23 photos publiées par la propriétaire elle-même sur la fiche Google Maps de la boutique (droits à elle). Publiées ici
**provisoirement**, dans un dépôt public, pour la démo — à confirmer avec la cliente. Slugs : sign-board (non utilisée),
storefront, bracelet, pendant-driftwood, necklace-niche, necklace-stand, linen-cabinet, ring-macro, pearl-earrings,
facade-sign, headpiece, hand-rings, ring-pedestal, black-pendant, vase-driftwood, driftwood-table, branches-plants,
plants-wood, flowers-plants, dried-flowers, pendant-bust, hand-bracelet. Textes alternatifs HU/EN dans `index.html` /
`src/i18n.ts` (clés `alt.*`). Aucun nom de pierre, aucun prix n'est associé à une photo.

## 7. Contenu : faits vérifiés le 10/12/2026 et points à confirmer
Vérifié (Google Maps + publications publiques de la fondatrice) : adresse ; GPS ; horaires **lun–jeu 11:00–16:00**, fermé
ven–dim ; fondatrice **Fairgrieve Sára** (« Sárika »), SHARIKA née en 2022 à Abu Dhabi, boutique à Budapest ; bijoux en
cuivre (électroformage), pierres naturelles, perles d'eau douce, feuilles/fleurs conservées dans le cuivre, 3–4 jours pour
une pièce texturée ; vêtements lin/soie ; objets en cuivre ; comptes officiels Instagram @sharikajewelry, Facebook
(page 100075786831094), TikTok @thesharikalife ; e-mail public sharikajewelry@gmail.com ; 2 avis Google réels (cités mot
pour mot, traduction française/hongroise indiquée). Citation de Sára et les 4 « raisons de porter du cuivre » = reprises
d'une publication Facebook publique du 10/12.
À CONFIRMER avec la cliente avant tout lancement : textes « Rólunk » et « A réz művészete » (reformulations de ses propres
posts) ; publication des avis ; photos ; e-mail ; horaires (elle ferme parfois plus tôt) ; ordre/noms des collections
(Gyűrűk, Nyakláncok, Fülbevalók, Karkötők, Len- és selyemruhák, Réztárgyak = catégories vues sur l'enseigne et dans ses posts).
Non trouvés (ne rien inventer) : téléphone, site web, prix, détail des pierres. Pas de page « Impresszum » (données
d'entreprise inconnues, comme DYRA). Note de bas de page : « Bemutató weboldal » (site de démonstration).

## 8. Décisions de design
- Marque = **cuivre** : jamais « or » dans les textes ; la section « The Art of Gold » du brief devient **« A réz művészete »**.
- **Hero = la vidéo plein écran** (décision du 10/12, voir §1 et §4) ; menu crème opaque par-dessus, titre/boutons/repères sous la vidéo.
- Palette : ivoire #fbf6ea / crème #f3eadb / sable #e6d6bd, cuivre #c98b69 et cuivre foncé #8a5a3e (accents), charcoal #1b1411
  et ink #120d0a (sections sombres), adaptée aux tons crème/ocre de la vidéo ; pas de dégradé doré, pas de rose.
- Typo : **Cormorant** (titres, italique d'accent) + **Jost** (texte), auto-hébergées (latin + latin-ext pour ő/ű).
- Sections : A hero (vidéo plein écran, puis cartouche texte) · B Rólunk · C Kollekciók (6 cartes décalées) · D A réz művészete (fond sombre, 4 points issus de la
  publication de Sára) · E Kiemelt darabok (piste à défilement, sans prix ni noms de pierres) · F Galéria (14 photos, colonnes
  équilibrées par JS, visionneuse clavier/tactile) · G Látogass el (adresse, horaires, itinéraire Google Maps, e-mail,
  réseaux, avis Google) · pied de page.
- Animations : apparition au défilement, parallaxe légère (souris seulement), survol des cartes (`@media (hover:hover)`).
  Lenis seulement avec souris précise et sans `prefers-reduced-motion`. Chargeur : emblème + trait, ≥ 1,1 s, sécurité 4,3 s.
- Mobile/tablette : aucune barre de défilement horizontale (320→1024 px testés), cibles tactiles ≥ 44 px, grilles en
  `minmax(0,1fr)`, menu burger sous 1280 px, bouton « Útvonal & nyitvatartás » du menu masqué sous 1400 px (déjà dans le menu).
- `noindex` partout (balise + en-tête Vercel) tant que la cliente n'a pas validé.

## 9. Tests réalisés (10/12/2026) et comment les rejouer
Build : `cd clients/sharika && npm ci && npm run build` (tsc strict + vite) ; contrôle mobile du dépôt :
`npm run build && node ../../scripts/check-mobile.mjs --dir dist` → vert (6 tailles).
Navigateur (Playwright, Chromium), serveur `npx vite preview --port 4197` puis `NODE_PATH=$(npm root -g) node <script>` :
- `hero2.cjs` : **27 tailles** (téléphones 320→430, paysage, tablettes, 1024→2560, fenêtre carrée) en HU, 5 en EN : boîte pleine
  largeur, haut/hauteur attendus, bonne source vidéo, vidéo qui joue, aucun défilement horizontal, barre Aurel entièrement sous le
  menu, bague finale sous le menu, bord noir masqué, aucune erreur → tout vert. (`SHOTS=1` : captures à 3 instants de la vidéo.)
- `cmp2.cjs` : 9 images rendues dans le navigateur (mise en page neutre 1:1 et vraie mise en page 1920×1080) à comparer à
  l'original décodé en BT.709 précis (`scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int`) — voir §4.
- `swap.cjs` : rotation / redimensionnement (390×844 → 844×390 → 390×844 → 1440×900) : source et poster changent, la lecture continue.
- `modes.cjs` (mouvement réduit : aucun téléchargement vidéo, poster seul ; sans JS : contenu visible, lecteur vide masqué),
  `interact.cjs` (langue + mémoire, ancres à 68 px, visionneuse, piste, burger, liens, images), `anchor.cjs`, `probe.cjs`, `full.cjs`.
Scripts : `/mnt/project-files/sharika/_build-tools/tests/` (LISEZMOI.txt).

## 10. Points ouverts pour l'utilisateur
1. Vidéo : maintenant plein écran, elle montre le site d'une AUTRE marque (« Aurel », « POUR THE GOLD. », « Shop rings », « 18K GOLD »).
   Garder telle quelle (règle du brief) ou fournir une vidéo propre à SHARIKA / sans incrustation.
2. ~~Variantes du hero~~ : le « plein écran » est **validé** (10/12, 20 h 19). Variantes écartées sauf nouvelle demande : (B) vidéo
   plein écran qui avance quand on fait défiler (ne serait plus le fichier identique : images pré-calculées) ; (C) refaire la scène
   en vrai code, avec les textes SHARIKA / cuivre, sans vidéo (contredit « pas de recréation » du brief).
3. Photos et vidéo dans le dépôt public : accord provisoire pour la démo ?
4. Projet Vercel à créer : Add New → Project → dépôt ASB → **Root Directory `clients/sharika`** (réglages dans `vercel.json`).
5. Domaine, numéro de téléphone, vraie page « Impresszum » : inconnus.

## 11. Prochaine tâche exacte
1. ✅ Feu vert de l'utilisateur sur l'aperçu du hero plein écran (10/12, 20 h 19 ; captures dans `/mnt/project-files/sharika/apercu/`).
2. ✅ PR ouverte depuis `claude/project-thread-la7ktc` (attribution requise, utilisateur assigné, revue demandée,
   `subscribe_pr_activity`). Ne pas fusionner : l'utilisateur fusionne lui-même, **rouge = ne pas fusionner**.
3. Surveiller le contrôle mobile (≈ 43 min) ; s'il est rouge, corriger (vérifié en local avant la PR : 6 tailles OK).
4. Après la fusion : l'utilisateur crée le projet Vercel (§10 point 4). Puis appliquer ses retouches dans `index.html` / `src/`
   (jamais d'effet sur la vidéo), relancer le build, `hero2.cjs` et le contrôle mobile, dans une NOUVELLE PR.

## 12. Protocole « REPRENDRE SHARIKA »
Lire ce fichier → `git log --oneline -- clients/sharika` + `git status` → `cd clients/sharika && npm ci && npm run build` →
lancer `npx vite preview --port 4197` et rejouer les scripts de test → reprendre à §11. Mettre ce fichier à jour à la fin de
chaque session. Ne jamais toucher aux effets sur la vidéo ni inventer de contenu.
