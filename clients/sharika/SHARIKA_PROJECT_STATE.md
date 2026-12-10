# SHARIKA Jewelry – état du projet (fichier de reprise)

> À lire en entier avant toute reprise (**« REPRENDRE SHARIKA »**). Puis vérifier le code réel : ce fichier peut
> être en retard sur le dépôt. Ne jamais recommencer de zéro.
> Signal de fin de session (limite d'usage) : `[SHARIKA_PAUSED — RESUME_FROM_PROJECT_STATE]`

Dernière mise à jour : 2026-12-10, fin de la 1re session (site complet construit et testé, aperçu envoyé,
en attente du feu vert de l'utilisateur avant d'ouvrir la PR).

## 1. Objectif et règles absolues
Site vitrine premium, cinématique, pour **SHARIKA Jewelry** (bijouterie de cuivre faits main, Budapest XIII.,
Hegedűs Gyula u. 20/B, 1136). Textes en **hongrois** (par défaut) + **anglais** (bouton HU/EN).
Règles de l'utilisateur (brief du 10/12/2026) :
- **La vidéo fournie (`Gold Rings.mp4`) est le hero, utilisée telle quelle** : aucun effet, aucun recadrage, aucune
  vitesse changée, aucun calque dessus, pas de contrôles ; logo, navigation, titre, texte et boutons sont AUTOUR.
- Rien d'inventé : activité, horaires, prix, matières, pierres, histoire, avis. Ne jamais ajouter de prix.
- Photos réelles de la boutique d'abord ; vérifier les comptes officiels.
- Animations discrètes seulement ; responsive complet ; accessible ; SEO ; tester dans un vrai navigateur.
- Règle générale du projet : **avant toute PR longue (contrôle mobile GitHub ≈ 43 min), montrer un aperçu et attendre le
  feu vert de l'utilisateur.** Ne rien toucher dans les autres dossiers `clients/`.

## 2. État (2026-12-10)
FAIT : recherche et vérification des faits (Maps, Facebook, Instagram) ; 23 photos de la boutique récupérées et
optimisées ; logo refait en vectoriel ; site complet (8 sections) en HU + EN ; vidéo hero (copie identique) ;
tests navigateur (bureau 1280→2560, tablette, mobile 320→430, anglais, mouvement réduit, sans JS) ; contrôle
`scripts/check-mobile.mjs` vert ; étape ajoutée dans `.github/workflows/mobile-check.yml`.
RESTE : feu vert de l'utilisateur → ouvrir la PR ; créer le projet Vercel (voir §10) ; points à confirmer avec la
cliente (§7) ; remplacer la vidéo si l'utilisateur en fournit une sans marque tierce (§4).

## 3. Structure des fichiers
```
clients/sharika/
  SHARIKA_PROJECT_STATE.md   ← ce fichier        README.md ← mode d'emploi
  index.html                 ← tout le contenu HU (source de vérité), à éditer directement (plus de gabarit)
  src/main.ts                ← Lenis (souris seulement), chargeur, vidéo, menu, ancres, apparition, parallaxe,
                               piste « Kiemelt darabok », galerie équilibrée + visionneuse
  src/i18n.ts                ← dictionnaire EN (clés data-i18n / data-i18n-alt / data-i18n-aria), ?lang=, localStorage
  src/styles.css             ← tout le style (variables, sections, points de rupture 1399/1279/1000/860/640/560)
  public/media/              ← hero.mp4, hero-mobile.mp4, hero-poster.webp
  public/img/                ← <slug>-{640,1024,1500|1536|1080}.webp + og.jpg
  public/logo/, favicon*, apple-touch-icon.png, icon-512.png, fonts/ (Cormorant + Jost, OFL)
  vercel.json (noindex + caches)   vite.config.ts   tsconfig.json   package.json
```
Hors dépôt (projet Claude, dossier partagé `/mnt/project-files/sharika/`) : `logo/` (SVG, PNG, sources du dessin),
`photos-source/` (originaux p00–p22 + planche contact), `video-source/Gold-Rings-original.mp4`, `apercu/` (captures),
`_build-tools/` (script de redimensionnement des photos, ancien gabarit, scripts de test `tests/`).

## 4. Vidéo du hero – implémentation (ne pas « améliorer »)
- `<video id="heroVideo" muted loop playsinline preload="auto" poster="/media/hero-poster.webp" width=1920 height=1080
  disablepictureinpicture disableremoteplayback>` : **sans `controls`, sans `autoplay`** (lecture par JS au moment où le
  chargeur disparaît, depuis la 1re image). Le `src` est posé par un petit script juste après la balise : bureau →
  `/media/hero.mp4` ; écran < 900 px ou mode économie de données → `/media/hero-mobile.mp4` ; mouvement réduit → rien
  n'est téléchargé, seul le poster (image 0) s'affiche.
- CSS : cadre 16:9, `object-fit: contain`, **aucun** filtre/opacité/transform/calque sur la vidéo ; le liseré décoratif est
  un pseudo-élément EXTÉRIEUR (`inset:-10px`). Pause hors écran / onglet caché ; si le navigateur refuse la lecture auto,
  nouvel essai au premier toucher. Largeur du cadre pilotée par `--stage` pour que la vidéo tienne en entier dans le
  premier écran (≥ 1280 px : titre au-dessus ; ≤ 1279 px et mobile : vidéo en premier, texte dessous).
- `hero.mp4` = **copie du flux de la vidéo d'origine** (`ffmpeg -c:v copy -an -movflags +faststart`, audio muet retiré) :
  somme de contrôle de chacune des 217 images identique à l'original (`framemd5`). 1920×1080, 30 i/s, 7,2 s, 5,4 Mo.
- `hero-mobile.mp4` : 1280×720, x264 CRF 24, 1,5 Mo, PSNR 45 dB / SSIM 0,992 contre l'original réduit à la même taille.
- Comparaison dans le navigateur (rendu 1:1 d'un cadre 1920×1080, 9 images, comparées à l'original décodé en BT.709) :
  écart moyen 0,5 à 0,8 niveau sur 255, PSNR 44–47 dB = arrondis de décodage, pas de différence visible
  (planche : `/mnt/project-files/sharika/apercu/comparaison-video-original-vs-site.jpg`).
- ⚠ **La vidéo fournie est un enregistrement du site d'UNE AUTRE MARQUE** (« Aurel® », « Cart 0 », « Shop rings »,
  « SOLID 18K GOLD · CAST WEEKLY », « POUR THE GOLD. »…) avec du texte anglais incrusté, et elle parle d'OR alors que
  SHARIKA travaille le CUIVRE. Gardée telle quelle, comme exigé ; l'utilisateur doit décider (§10). Sa provenance/ses droits
  sont inconnus : elle est publiée dans un dépôt PUBLIC.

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
- Palette : ivoire #fbf6ea / crème #f3eadb / sable #e6d6bd, cuivre #c98b69 et cuivre foncé #8a5a3e (accents), charcoal #1b1411
  et ink #120d0a (sections sombres), adaptée aux tons crème/ocre de la vidéo ; pas de dégradé doré, pas de rose.
- Typo : **Cormorant** (titres, italique d'accent) + **Jost** (texte), auto-hébergées (latin + latin-ext pour ő/ű).
- Sections : A hero · B Rólunk · C Kollekciók (6 cartes décalées) · D A réz művészete (fond sombre, 4 points issus de la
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
Navigateur (Playwright, Chromium) : vidéo qui joue (muette, boucle, sans contrôles, `hero-mobile` choisi sur petit écran),
aucune erreur console/réseau, aucune image cassée, ancres sans lien mort, liens externes en `rel=noopener`, changement de
langue (+ mémoire après rechargement), menu burger, visionneuse (flèches, Échap, retour du focus), piste « Kiemelt darabok »,
atterrissage des ancres à 68 px sous le haut, tailles 320/375/390/430/768/1024/1180/1194/1280/1366/1440/1536/1920/2560,
vidéo entièrement visible dans le premier écran partout, mouvement réduit (aucun téléchargement vidéo), JavaScript désactivé.
Scripts de test : `/mnt/project-files/sharika/_build-tools/tests/` (serveur : `npx vite preview --port 4197`).

## 10. Points ouverts pour l'utilisateur
1. Vidéo : garder telle quelle (marque « Aurel » visible, or) ou fournir une version sans incrustation / une vidéo de SHARIKA.
2. Photos et vidéo dans le dépôt public : accord provisoire pour la démo ?
3. Projet Vercel à créer : Add New → Project → dépôt ASB → **Root Directory `clients/sharika`** (réglages dans `vercel.json`).
4. Domaine, numéro de téléphone, vraie page « Impresszum » : inconnus.

## 11. Prochaine tâche exacte
1. Attendre le feu vert de l'utilisateur sur l'aperçu (captures dans `/mnt/project-files/sharika/apercu/`).
2. Puis : commit/push sur `claude/project-thread-la7ktc`, ouvrir la PR (attribution requise), assigner l'utilisateur, demander sa
   revue, `subscribe_pr_activity` ; ne pas fusionner (l'utilisateur fusionne lui-même).
3. Appliquer ses retouches dans `index.html` / `src/` (jamais sur la vidéo) puis relancer le build et le contrôle mobile.

## 12. Protocole « REPRENDRE SHARIKA »
Lire ce fichier → `git log --oneline -- clients/sharika` + `git status` → `cd clients/sharika && npm ci && npm run build` →
lancer `npx vite preview --port 4197` et rejouer les scripts de test → reprendre à §11. Mettre ce fichier à jour à la fin de
chaque session. Ne jamais toucher aux effets sur la vidéo ni inventer de contenu.
