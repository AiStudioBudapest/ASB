# SHARIKA – version « Premium » (un cran au-dessus du site `clients/sharika`, plus spectaculaire)

Demande de l'utilisateur (11/12) : trois niveaux — Essentiel (`clients/sharika-essentiel`), Prestige sans boutique (`clients/sharika-prestige`), **Premium** = le webshop de démonstration enrichi.
Ajouts par rapport à `clients/sharika` (le reste est identique : boutique, panier, fiches, écran de chargement, Shopify non branché) :
- **Lookbook** plein écran (`#lookbook`) : 6 photos qui défilent horizontalement pendant qu'on descend (section épinglée sur souris ; rangée à faire glisser sur téléphone/tablette ; statique en mouvement réduit) — `src/ui/spectacle.ts`.
- **Hero en profondeur** : le grand mot, la photo et les puces bougent à des vitesses différentes avec la souris (ordinateur seulement).
- **Bandeau cuivre défilant** (matériaux) sous le hero.
- **Favoris** (cœur sur chaque carte, filtre « ♥ Kedvencek » dans la boutique, mémorisés dans le navigateur) — `src/ui/fav.ts`.
- **Transitions entre pages** (`@view-transition`, navigateurs compatibles).
Projet Vercel séparé à créer (Root Directory `clients/sharika-premium`, `noindex`). Les consignes ci-dessous (rien d'inventé, cuivre jamais « or », Shopify non branché) restent valables.

---

# SHARIKA Jewelry – site + webshop de démonstration

Site de **SHARIKA Jewelry** (bijoux de cuivre faits main, Budapest XIII., Hegedűs Gyula u. 20/B) avec un **webshop de
démonstration** (bijoux d'exemple, panier, pas de paiement). Projet **indépendant** du site de l'agence : son propre
`package.json`, son propre projet Vercel. **Hongrois seul pour l'instant** (demande du 11/12/2026, l'anglais viendra plus tard).
Avant toute reprise : lire **`SHARIKA_PROJECT_STATE.md`** (« REPRENDRE SHARIKA »).

Refonte du 11/12/2026 : mise en page et style d'après une maquette Pinterest fournie par l'utilisateur (fond bordeaux, mot
fantôme géant, titres en capitales, cartes arrondies, bento, FAQ). Seuls la mise en page et le style sont repris, jamais
ses photos, textes, logos de marques, chiffres ni avis. **Aucune vidéo** (l'ancien hero vidéo est retiré, ne pas le remettre).

## Commandes
```bash
cd clients/sharika
npm ci               # installation (Lenis, Vite, TypeScript)
npm run dev          # http://localhost:5197/   (/shop, /shop/gyuru-minta-01 fonctionnent aussi en dev)
npm run build        # tsc (strict) + vite build → dist/
npm run preview      # sert dist/ sur http://localhost:4197/
npm run check:mobile # (après build) contrôle du dépôt : aucun défilement horizontal 320–1024 px, erreurs JS, champs ≥ 16 px
```

## Structure
| Quoi | Où |
|---|---|
| Accueil (hero, matériaux, « Több, mint ékszer », « A réz művészete », visite, pièces vedettes, avis, FAQ) | `index.html` |
| Boutique (filtres, tri) / fiche produit | `shop.html` / `product.html` (URL `/shop` et `/shop/<handle>`) |
| En-tête, pied de page, tiroir du panier, symboles SVG, écran de chargement (partagés par les 3 pages) | `src/partials/*.html` (inclus par `<!--@include nom-->`, plugin dans `vite.config.ts`) |
| Écran de chargement (logo + SHARIKA + barre) | `src/partials/loader.html`, `src/ui/loader.ts`, bloc « Betöltő képernyő » de `src/styles.css`, petit script dans le `<head>` des 3 pages (voir plus bas) |
| Produits de démonstration (catégories, photos, variantes, prix d'exemple) | `src/data/products.json` |
| Couche « boutique » indépendante de la source : types, catalogue, panier, formats | `src/shop/{types,catalog,cart,format}.ts` |
| Raccord Shopify (**non branché**, documenté) | `src/shop/shopify.ts` |
| Textes affichés par le JS (panier, boutique, fiche) | `src/texts.ts` |
| Interface (cartes, tiroir du panier, menu, défilement Lenis, apparitions) | `src/ui/*.ts`, `src/pages/*.ts`, `src/main.ts` |
| Couleurs (vin / rose / cuivre), typo (Plus Jakarta Sans + Lora, auto-hébergées), mise en page | `src/styles.css` |
| Photos | `public/img/<nom>-640\|1024\|1500.webp` ; logo `public/logo/` ; polices `public/fonts/` |

Détails d'implémentation à ne pas casser : mobile/tablette 100 % (aucun défilement horizontal de 320 à 1024 px, champs et
`<select>` ≥ 16 px, zones tactiles ≥ 44 px, grilles en `minmax(0,1fr)`, éléments larges dans un conteneur `overflow-x:clip`) ;
`:hover` seulement dans `@media (hover:hover)` ; Lenis seulement avec souris précise et sans `prefers-reduced-motion` ; contenu
visible sans JavaScript (les grilles de produits affichent alors un message `<noscript>`) ; interlignage des titres en capitales
≥ 1,07 (sinon les accents É/Ő/Ű touchent la ligne du dessus).

## Ajouter / modifier un produit de démonstration
Éditer `src/data/products.json` : `id`, `handle` (devient l'URL `/shop/<handle>`), `category` (`gyuru`, `nyaklanc`, `fulbevalo`,
`karkoto`), `title`/`description` (`{"hu": "…"}`), `images` (`slug` = nom du fichier dans `public/img/`, tailles disponibles, texte
alternatif), `variants` (une seule variante = bouton « Kosárba » direct ; plusieurs, par ex. tailles de bague = page produit),
`demo: true` (affiche l'étiquette « demó » et « minta ár »). **Les noms « minta 01 », les prix et l'association photo ↔ produit sont
arbitraires** : ce sont des exemples pour montrer la boutique, pas de vrais produits.

## Shopify bekötése (raccorder Shopify, plus tard)
**Rien n'est branché aujourd'hui.** Le site ne dépend que des interfaces de `src/shop/types.ts` (`Catalog`, `CartSnapshot`,
`CheckoutResult`) ; remplacer la source ne touche ni les cartes, ni la boutique, ni la fiche produit, ni le tiroir du panier.
1. Côté Shopify : créer l'accès **Storefront API** (headless / application personnalisée) et un jeton **public** de Storefront
   (lecture des produits + panier). Ne jamais mettre de jeton « admin » dans le site.
2. Côté Vercel du projet SHARIKA : variables d'environnement `VITE_SHOPIFY_DOMAIN` (ex. `xxx.myshopify.com`) et
   `VITE_SHOPIFY_STOREFRONT_TOKEN` (et, si besoin, `VITE_SHOPIFY_API_VERSION` : la dernière version stable, à vérifier sur
   shopify.dev/docs/api/usage/versioning ; Shopify en publie une par trimestre).
3. `src/shop/shopify.ts` : écrire `createShopifyCatalog()` (les requêtes GraphQL sont déjà notées dans `QUERIES`) qui traduit les
   produits Shopify vers `ShopProduct` (prix en forint entier, `handle` = URL, identifiant de variante GID = clé du panier).
   Puis, dans `src/shop/catalog.ts`, utiliser ce catalogue quand `isShopifyConfigured()` est vrai.
4. `src/shop/cart.ts` : réécrire `add / setQty / remove / snapshot` avec `cartCreate`, `cartLinesAdd`, `cartLinesUpdate`,
   `cartLinesRemove`, et faire pointer `checkout()` vers `cart.checkoutUrl` (le paiement se fait chez Shopify, jamais sur ce site).
5. Retirer les mentions « démo » (`demo: false`, bandeau « Bemutató bolt », pied de page, `texts.ts`) et ajouter les pages légales
   d'une boutique réelle (Impresszum, ÁSZF, adatvédelem, retours) **fournies par la cliente, jamais inventées**.
6. Vérifier : `npm run build`, contrôle mobile, un achat de test en mode test Shopify.

## Écran de chargement
Logo cuivre + « SHARIKA » + barre fine sur le bordeaux du hero. **Quand** : seulement à l'arrivée depuis l'extérieur (adresse tapée,
favori, réseau social : `document.referrer` vide ou d'une autre origine) ; **jamais** en passant d'une page du site à l'autre, ni sans
JavaScript. Le script du `<head>` (dans `index.html`, `shop.html`, `product.html`) pose `has-loader` sur `<html>` et un filet de
sécurité de 8 s. `src/ui/loader.ts` attend les polices et `load` (2,3 s minimum, 6 s maximum ; 0,45 s en mouvement réduit), verrouille
le défilement, puis fond la page (0,7 s). Durée totale visible ≈ 3,1 s (elle était de ≈ 2,3 s : ralentie « légèrement » à la demande du
client le 11/12). Les animations du logo, des lettres, de « JEWELRY » et de la barre (bloc `.loader` de `styles.css`) sont calées pour finir
juste avant les 2,3 s : si on change `MIN_MS`, ajuster ces durées avec lui. Les animations du hero et `initReveal()` démarrent à la sortie (pas derrière le chargeur).
Pour le désactiver : retirer `<!--@include loader-->` et le script `has-loader` des 3 pages. Pour tester : ouvrir l'adresse dans un
nouvel onglet (ou `page.goto(url)` sans `referer` dans Playwright) ; avec `referer` du même site, il ne s'affiche pas.

## Ajouter l'anglais plus tard
Tous les textes JS passent par `src/texts.ts` (`hu` seulement ; ajouter un objet `en` de même forme et changer `LANG`) et les données
produit sont déjà des `{hu, en?}` (`Localized`). Les textes statiques sont dans les 3 fichiers HTML et dans les partials : il
faudra un petit système de traduction (l'ancienne version du site en avait un : `src/i18n.ts` avec `data-i18n`, récupérable dans
l'historique git avant la refonte du 11/12/2026).

## Déploiement (projet Vercel séparé « sharika », créé)
Vercel (équipe ASB) → projet **sharika**, **Root Directory `clients/sharika`** (framework Vite, en-têtes et réécritures dans
`vercel.json`). Le site est en `noindex` (balise + en-tête) tant que la cliente n'a pas validé. L'aperçu des branches est protégé par
la connexion Vercel.
**À vérifier en ligne** : `/shop` (cleanUrls) et `/shop/<handle>` (réécriture vers `product.html`) fonctionnent, y
compris en rechargeant la page ; sinon corriger `vercel.json` (la réécriture n'a pu être testée qu'en local).

## Ce qui est vérifié, ce qui ne l'est pas
- Vérifié le 10/12/2026 : adresse, horaires (lun–jeu 11–16 h), fondatrice, comptes officiels, 2 avis Google, histoire (publications
  publiques de la fondatrice). **Rien d'autre n'est affirmé : pas de vrais produits, pas de prix réels, pas de noms de pierres, pas de
  statistiques.** Les prix affichés sont des exemples étiquetés « demó ».
- À confirmer avec la cliente : reformulations « Rólunk » / « A réz művészete », publication des avis, droit d'usage des photos
  (toutes publiées par elle sur Google Maps, dépôt public = provisoire), e-mail public, horaires, vrais produits et prix.
- Pas de page « Impresszum » ni de téléphone : données inconnues, ne rien inventer.

## Nyelvek: magyar, angol, német

- A fejlécben (asztali gép) és a mobil menüben HU / EN / DE váltó. Új látogató mindig magyarul indul; a választás a `localStorage`-ban él (`sharika_lang`), váltáskor az oldal újratöltődik (a betöltő képernyő ilyenkor nem jelenik meg újra).
- HTML-ben lévő szövegek: `src/i18n/static-dict.ts` (kulcs = a magyar szöveg, érték = [angol, német]; az ikonok helyén „§”). Új vagy módosított magyar szöveg az `.html`-ben = új/módosított sor ott is; ami hiányzik, magyarul marad.
- JS-ből jövő szövegek (kosár, bolt, termékoldal): `src/texts.ts` (`hu`, `en`, `de`). Termékek, kategóriák, képleírások: `src/data/products.json` (`hu` / `en` / `de` mezők).
- A termék- és az üzletadatok (cím, nyitvatartás, vélemények) nem változtak; a Dimitrios K. angol véleménye eredetiben marad, magyarul fordítással.

## Üzenet űrlap („Írj nekünk”, a lap alján)

- Az oldal alján (`#uzenet`) űrlap van: e-mail-cím + üzenet; a „Küldés” a FormSubmit szolgáltatáson át elküldi a SHARIKA címére (`src/ui/contact.ts`, `TO`). Nem nyílik meg a levelezőprogram; sehol nincs `mailto:` hivatkozás.
- Egyszeri teendő: az első üzenetnél a FormSubmit megerősítő e-mailt küld a `sharikajewelry@gmail.com` címre; azon a linken jóvá kell hagyni, utána érkeznek az üzenetek. Másik cél címnél a `TO` értékét kell cserélni.
