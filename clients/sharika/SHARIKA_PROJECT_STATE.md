# SHARIKA Jewelry – état du projet (fichier de reprise)

> À lire en entier avant toute reprise (**« REPRENDRE SHARIKA »**). Puis vérifier le code réel : ce fichier peut
> être en retard sur le dépôt. Ne jamais recommencer de zéro.
> Signal de fin de session (limite d'usage) : `[SHARIKA_PAUSED — RESUME_FROM_PROJECT_STATE]`

Dernière mise à jour : 2026-12-11, matin. **Site recommencé (3e version) : webshop de démonstration d'après une maquette
Pinterest, prêt pour Shopify, sans vidéo, en hongrois seul.** Construit et testé en local ; **aperçu à valider par l'utilisateur
AVANT d'ouvrir la PR** (règle du 6/12). Les versions 1 (vidéo en cadre, refusée) et 2 (vidéo plein écran, fusionnée dans `main` par la PR #141) sont dans
l'historique git, pas à reprendre.

## 1. Objectif et règles absolues
Demande de l'utilisateur (11/12/2026, 0 h 23 Budapest) : « On va recommencer le site de Sharika. Je vais t'envoyer un site Pinterest
et tu vas devoir le recopier. Et mettre des bijoux de démonstration parce que ce sera aussi un webshop. Et prends en compte qu'il sera
connecté à la fin à Shopify. » Puis : « Non, non, tu vas aussi enlever la vidéo. » et « la langue du site en Hongrois pour l'instant ».
- **Aucune vidéo** (l'ancienne vidéo « Aurel » est supprimée ; elle reste dans l'historique du dépôt PUBLIC, l'effacer = réécriture
  d'historique, seulement sur demande explicite ; original dans `/mnt/project-files/sharika/video-source/`).
- **Hongrois seul** pour l'instant (pas de bouton de langue) ; l'anglais viendra plus tard (voir README).
- **Référence Pinterest** = maquette « Ornate Jewelry » (@uiux.amina), copie dans `/mnt/project-files/sharika/reference/`. On reproduit
  la mise en page et le style ; **jamais** ses photos, textes, logos de marques (Cartier, Tiffany…), chiffres (« 10K+ », « 98 % »),
  faux avis ni formules d'abonnement.
- **Webshop de démonstration** : bijoux d'exemple (noms neutres « Gyűrű · minta 01 », prix d'exemple étiquetés « demó », photos réelles de
  la boutique associées arbitrairement), panier réel mais **aucun paiement**. **Shopify : prévu à la fin, NON connecté**, seulement préparé.
- Marque = **cuivre**, jamais « or ». Rien d'inventé (vrais produits, prix, avis, statistiques, infos légales). Pas d'Impresszum tant que
  les données d'entreprise sont inconnues.
- Mobile/tablette 100 % ; `noindex` ; projet Vercel séparé « sharika » (Root Directory `clients/sharika`, créé par l'utilisateur le 11/12).
- Règle générale : **aperçu rapide + feu vert AVANT toute PR longue** (contrôle mobile GitHub ≈ 43 min). L'utilisateur fusionne vite ;
  après une fusion, les retouches vont dans une NOUVELLE PR depuis `origin/main`. Ne rien toucher dans les autres dossiers `clients/`.

## 2. État (2026-12-11)
FAIT : nouvelle structure multi-pages, style complet, catalogue de démonstration (10 produits, 4 catégories), panier, filtres/tri, fiche
produit, couche Shopify préparée (non branchée), documents mis à jour ; `npm run build` (tsc strict + vite) vert ; contrôle du dépôt
`check-mobile` vert (3 pages × 6 tailles) ; essais navigateur : bureau 1440 / 1920 / 2560, tablette, mobiles 320→430, paysage, mouvement
réduit, sans JS, panier (ajout, quantités, suppression, mémoire après rechargement, Échap, clic sur le fond, piège du focus),
filtres, tri, lien profond `/shop?kategoria=…`, page produit inconnue, `/product.html` sans identifiant → aucune erreur JS.
PR #151 FUSIONNÉE le 11/12 à 1 h 33 (merge `cf8ac55`) ; contrôle mobile GitHub fini VERT à 2 h 10 ; projet Vercel « sharika » créé par
l'utilisateur (Root Directory `clients/sharika` confirmé, builds verts).
**2e demande (11/12, 14 h 47) — FAIT, PR #155 FUSIONNÉE le 11/12 à 18 h 42 (merge `cd09304`)** : (1) photo de la main du hero plus petite et plus
basse (le mot « SHARIKA » se voit en entier ; ordinateur et mobile) ; (2) **écran de chargement** (voir README « Écran de chargement » et §4) ;
(3) cible tactile du lien « Bolt » du menu portée à 44 px de large. Tests : `tests-v4/` (§8), contrôle du dépôt vert.
**3e demande (11/12, 15 h 32) — FAIT dans la même branche** : le grand mot « SHARIKA » de l'accueil est plus clair et plus contrasté, « légèrement »
(voir §4, « Mot fantôme »). Aperçu `apercu/v5-*`.
**4e demande (11/12, 19 h 35) — FAIT dans une NOUVELLE branche/PR depuis `origin/main` (PR #155 déjà fusionnée)** : écran de chargement « légèrement plus
lent » : `MIN_MS` 1,5 s → 2,3 s et animations du `.loader` allongées d'autant (logo 1,4 s, lettres 1,1 s décalées de 0,1 s dès 0,4 s, « JEWELRY » dès 1,15 s,
barre 2,1 s) ; durée totale visible mesurée ≈ 2,27 s → ≈ 3,07 s. Aperçu `apercu/v6-*` (GIF avant/après + planche) ; test A5 de `loader-tests.cjs` ajusté (2,6–4,4 s).
RESTE : feu vert de l'utilisateur pour la PR du chargeur plus lent ; **vérification de `/shop/<handle>` en ligne** (réécriture
`vercel.json`, testée seulement en local ; l'aperçu Vercel est protégé, le conteneur ne peut pas l'ouvrir : demander à l'utilisateur) ;
contenu réel (produits, prix, photos, textes validés par la cliente) ; branchement Shopify ; anglais.

## 3. Structure des fichiers
```
clients/sharika/
  index.html  shop.html  product.html   ← 3 pages HTML (têtes, JSON-LD, contenu statique HU)
  src/partials/{loader,icons,header,cart,footer}.html  ← partagés, inclus par <!--@include nom--> (plugin dans vite.config.ts)
  src/main.ts                 ← point d'entrée : défilement (Lenis souris seulement), menu, panier, apparitions, puis la page (body[data-page])
  src/pages/{home,shop,product}.ts   ← rendu des grilles / filtres / tri / fiche produit
  src/ui/{dom,scroll,loader,reveal,nav,cards,cart-ui}.ts  ← cartes produit, tiroir du panier (focus piégé, Échap), menu mobile, apparitions, écran de chargement
  src/shop/{types,catalog,cart,format,shopify}.ts   ← COUCHE BOUTIQUE : interface Catalog / panier (localStorage `sharika_cart_v1`, ne
                                stocke que {variantId, quantité}) / formats de prix / raccord Shopify documenté et non branché
  src/data/products.json      ← catalogue de démonstration
  src/texts.ts                ← textes affichés par le JS (hu ; l'anglais = un objet `en` + `LANG`)
  src/styles.css              ← tout le style (variables `--wine-*`, `--rose-*`, `--copper`, `--ink`…)
  public/img/ (photos <slug>-{640,1024,1500|1536|1080}.webp + og.jpg), public/logo/, public/fonts/ (Plus Jakarta Sans + Lora, OFL), favicons
  vercel.json (cleanUrls, réécriture /shop/:handle → /product.html, noindex, caches)   vite.config.ts (appType mpa, 3 entrées)
```
Hors dépôt (projet Claude, `/mnt/project-files/sharika/`) : `reference/` (maquette Pinterest), `logo/`, `photos-source/`, `video-source/`,
`apercu/` (captures ; préfixes `v3-` webshop, `v4-` hero + chargement), `_build-tools/` (dont `tests-v3/` : scripts Playwright de cette version).

## 4. Design (d'après la référence)
- Hero bordeaux (`#5b1023 → #4a0c1b → #2e0710` + halo), énorme mot fantôme « SHARIKA » à moitié caché par la photo des bagues, titre en
  capitales grasses « VISSZA A LÉNYEGHEZ. », phrase soulignée, bouton blanc à flèche noire + bouton contour, deux « puces » flottantes
  (photo + carte sombre « Látogass el »), rangée de 4 repères (2022 / Kézzel / Egyedi / XIII. ker.), croix de repérage et filets.
  **Téléphone/tablette** : la photo est dans le flux sous le mot fantôme, elle s'efface vers le bas et le titre repose sur du bordeaux
  uni (sinon illisible sur les fleurs) ; ≥ 900 px mise en page absolue comme la référence.
- **Hero, réglage du 11/12** : la photo est plus petite et plus basse pour montrer tout le mot fantôme. ≥ 900 px : `.hero{--ghost-h:calc(.82*min(19.4vw,340px))}`,
  `.hero__photo{inset:calc(var(--nav-h) + var(--ghost-h)*.66 + 1.4vw) var(--edge) 0 auto; width:min(46vw,720px)}`, fondu du haut 0→16 %, du bas 70→100 %,
  `object-position:50% 36%` (les bagues restent hors de la puce sombre du bas). Mobile/tablette : photo à 88 % de large (max 560 px), collée à droite,
  fondue à gauche (masque horizontal ∩ vertical), `margin-top:clamp(38px,14vw,112px)`. Si on la remonte, le mot « SHARIKA » est de nouveau caché.
- **Mot fantôme « SHARIKA »** (11/12, 3e demande : « plus blanc / plus de contraste, mais légèrement ») : `.hero__ghost` = dégradé vertical
  `rgba(246,205,214,.72) → rgba(216,134,158,.58) 62 % → rgba(176,76,104,.36)` (avant : `.5 / .34 / .14` en tons plus sombres). Contraste mesuré sur le fond
  (ordinateur) : haut 1,8 → 3,9:1, milieu 1,35 → 2,7:1, bas 1,1 → 1,7:1 ; variantes plus claires essayées et écartées (trop « blanc », il concurrence le titre).
  Le mot « WEBSHOP » de la page boutique (`.pagehead__ghost`) **garde l'ancien dégradé** (`background-image` dans sa propre règle) : le titre et l'étiquette
  passent dessus, la page est identique pixel pour pixel. **Piège** : sur les écrans d'ordinateur peu hauts (≈ 650–780 px de haut : 1440×700, 1536×730,
  1280×650…) l'étiquette et le titre du hero passent DEVANT le mot (le bloc de texte est collé en bas) ; un mot plus clair y rend l'étiquette illisible
  (2,2:1). Remède en place (≥ 900 px) : étiquette en `--rose-100` + ombre sombre douce sur l'étiquette et le titre → étiquette ≥ 5,2:1 et titre ≥ 4,2:1 sur
  1280×650 … 1920×1080. Si on éclaircit encore le mot, remesurer avec `tests-v4/legib.cjs` + `legib.py` (et `overlap.cjs` pour voir où ça se recouvre).
- **Écran de chargement** (11/12) : bordeaux du hero, logo `logo-mark.svg` + « SHARIKA » en Lora (lettres qui arrivent une à une) + « JEWELRY » cuivre + barre
  cuivre ; sortie en fondu (0,7 s). Pièges : (1) il ne s'affiche que si le `<head>` pose `has-loader` (référent externe/vide + JS) — c'est voulu, sinon il
  reviendrait à chaque page de la boutique ; (2) les animations d'entrée du hero sont en pause tant que `has-loader` sans `loader-leaving` (sinon elles se
  jouent derrière le chargeur) ; (3) `initReveal()` est appelé à la sortie (`initLoader().then(initReveal)`) ; les `observeReveal()` des pages sont sans effet
  avant, puis `initReveal` rattrape tout ; (4) `lockScroll(false)` au DÉBUT du fondu (la barre de défilement revient sous le chargeur opaque, sans saut visible) ;
  (5) en mouvement réduit les animations/transitions sont coupées par la règle globale : le chargeur est statique et court (0,45 s) ; (6) le filet de sécurité
  de 8 s est dans le `<head>` (indépendant du bundle) ; (7) l'étiquette « K » manquante sur une capture réduite = artefact de réduction d'image, pas un bug ;
  (8) **durées couplées** : `MIN_MS` (loader.ts, 2,3 s) et les animations du bloc `.loader` (styles.css : dernière lettre finie à 2,1 s, « JEWELRY » à 2,2 s, barre à 2,1 s)
  doivent finir juste avant la sortie ; si on change l'un, changer l'autre (demande du 11/12 : « légèrement plus lent », avant 1,5 s). Le fondu de sortie (0,7 s) est
  aussi dans `LEAVE_MS` (0,75 s).
- Pastilles roses « ✦ … », titres en 3 tons (encre `#3a0612` / bordeaux `#801026` / rose poussière `#b4707f`), cartes statistiques, bento
  (cartes + photo avec note Google + grande photo), panneau large « Látogass el » (photo de la devanture sous un dégradé bordeaux),
  cartes produit (catégorie, nom en serif Lora, prix, bouton pilule), sélecteur de catégorie en pilule, avis (carte résumé + 2 vrais avis
  Google), FAQ `<details name="faq">`, pied de page bordeaux très sombre (`#31010f`).
- **Pièges rencontrés** : (1) une boîte `aspect-ratio` dont l'`<img>` est en `height:100%` s'agrandit selon l'image (min-height auto, même
  avec `overflow:clip`) → toujours `position:relative` sur la boîte et `img{position:absolute;inset:0}` ; (2) accents É/Ő/Ű des titres en
  capitales qui touchent la ligne du dessus → interlignage ≥ 1,07 (hero 1,14) ; (3) `[hidden]` doit rester `display:none` (règle globale) ;
  (4) un `<a>` qui doit être cliquable partout (carte produit) = lien étiré `::after` + bouton « Kosárba » au-dessus (`z-index`).
- Polices : Plus Jakarta Sans (titres 800 capitales, texte) + Lora (serif des noms/prix/titres de section), auto-hébergées, latin + latin-ext (ő/ű).

## 5. Webshop et Shopify
- Aujourd'hui : `catalog.ts` lit `products.json` ; `cart.ts` garde le panier en `localStorage` ; `checkout()` répond `{ok:false, reason:'demo'}` et
  le bouton du tiroir est désactivé (« Fizetés hamarosan (demo) »). Cartes à une seule variante : « Kosárba » direct ; plusieurs
  variantes (tailles de bague d'exemple 52/54/56/58) : « Részletek » vers la fiche produit.
- Branchement futur : voir `README.md`, section « Shopify bekötése » et les commentaires de `src/shop/shopify.ts` (jeton Storefront public
  dans les variables Vercel `VITE_SHOPIFY_*`, jamais dans le code). **Ne rien brancher sans demande de l'utilisateur.**

## 6. Logo et photos (inchangés)
Logo : emblème « S » redessiné en SVG (`public/logo/`, ce n'est PAS un fichier officiel de la marque ; sources dans
`/mnt/project-files/sharika/logo/`). Photos : 23 photos publiées par la propriétaire sur la fiche Google Maps, utilisées
**provisoirement** dans le dépôt public pour la démo (à confirmer avec la cliente). Aucun nom de pierre ni prix réel n'est associé à une photo.

## 7. Contenu : faits vérifiés et points à confirmer
Vérifié le 10/12 (Maps + publications publiques de la fondatrice) : 1136 Budapest, Hegedűs Gyula u. 20/B ; GPS 47.5151072, 19.0542254 ;
horaires **lun–jeu 11:00–16:00** (fermé ven–dim) ; fondatrice **Fairgrieve Sára** ; SHARIKA née en 2022 à Abu Dhabi, boutique à
Budapest ; cuivre, électroformage, pierres naturelles, perles d'eau douce, feuilles/fleurs conservées dans le cuivre, 3–4 jours pour une
pièce texturée ; Instagram @sharikajewelry, Facebook (page 100075786831094), TikTok @thesharikalife ; e-mail sharikajewelry@gmail.com ;
Google 5,0 (2 avis réels cités mot pour mot : Dimitrios K. (EN + traduction HU) et Luca H.).
À CONFIRMER avec la cliente : textes « Rólunk » / « A réz művészete » (reformulations de ses posts), publication des avis, photos
(droit d'usage), e-mail, horaires, **vrais produits, noms, prix, tailles, descriptions, livraison et paiement**. Non trouvés (ne rien
inventer) : téléphone, site web, prix, détail des pierres.

## 8. Tests (11/12/2026) et comment les rejouer
Build : `cd clients/sharika && npm ci && npm run build` ; contrôle du dépôt : `node ../../scripts/check-mobile.mjs --dir dist` (3 pages × 6 tailles).
Navigateur (Playwright, Chromium) avec `npx vite preview --port 4197`, puis `NODE_PATH=$(npm root -g) node <script>` ; scripts dans
`/mnt/project-files/sharika/_build-tools/tests-v3/` : `shot.cjs` (captures bureau/mobile), `cart-test.cjs` (panier, fiche produit, filtres, tri, pages
inconnues, FAQ), `mobile-test.cjs` (13 tailles × 4 pages : défilement horizontal, erreurs, champs ≥ 16 px, images cassées, cibles tactiles),
`modes.cjs` (mouvement réduit, sans JS), `mshots.cjs`/`hero-shots.cjs` (captures mobiles), `targets.cjs` (liste des cibles < 44 px), `zoom.cjs`.
Version 4 (écran de chargement, hero) : `/mnt/project-files/sharika/_build-tools/tests-v4/` — `loader-tests.cjs` (arrivée directe, molette bloquée, durée,
navigation interne, /shop et fiche produit, mouvement réduit, sans JS, filet de sécurité 8 s, 320→768 px, lien profond `/#kapcsolat`), `hero.cjs`, `prev.cjs`
(captures avant/après), `old/` (anciens scripts adaptés : port 4297 + `referer` pour sauter le chargeur). Mot fantôme (3e demande) : `serve.cjs <dist> <port>`
(serveur statique, pour garder une copie « avant »), `variants.cjs` + `measure.py` (couleurs essayées et contraste du mot), `legib.cjs` + `legib.py` (lisibilité de
l'étiquette/du titre devant le mot, 8 tailles d'écran), `overlap.cjs` + `overlap.py` (recouvrement texte/mot), `shots2.cjs` + `compose.py` (avant/après).
Durée du chargeur (4e demande) : `rec.cjs <port> <dossier> <l> <h>` (enregistre l'arrivée directe en vidéo) + `mk-preview.py` (GIF et planche avant/après).
Pour sauter le chargeur dans un test :
`page.goto(url, { referer: base + '/' })`.

## 9. Points ouverts pour l'utilisateur
1. Feu vert pour la PR « écran de chargement légèrement plus lent » (4e demande, 11/12) ; vérification de `/shop/<handle>` sur Vercel (à faire par l'utilisateur).
2. Photos dans le dépôt public (provisoire) ; l'ancienne vidéo « Aurel » reste dans l'historique git public (à effacer ? = réécriture d'historique).
3. Contenu réel du webshop : produits, noms, prix, tailles, livraison, paiement (viendront avec Shopify) ; pages légales d'une boutique réelle.
4. Anglais : à ajouter plus tard (README). Domaine, téléphone, Impresszum : inconnus.

## 10. Protocole « REPRENDRE SHARIKA »
Lire ce fichier → `git log --oneline -- clients/sharika` + `git status` → `cd clients/sharika && npm ci && npm run build` → lancer
`npx vite preview --port 4197` et rejouer les scripts (§8) → reprendre à §2 « RESTE ». Mettre ce fichier à jour à la fin de chaque
session. Ne jamais remettre de vidéo, ne jamais inventer de contenu, ne rien brancher sur Shopify sans demande.
