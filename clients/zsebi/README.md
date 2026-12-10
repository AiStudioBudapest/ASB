# Zsebi — site vitrine (démo pour un client potentiel)

Site d'une page pour **Zsebi**, pâtisserie/boulangerie artisanale (Pozsonyi út 22, 1137 Budapest). Vite + TypeScript, **sans framework et sans 3D**, Lenis pour le défilement doux (souris uniquement). Contenu en **hongrois** (langue par défaut) avec un bouton **EN**. Projet Vercel **séparé** du site de l'agence : Root Directory `clients/zsebi`, preset Vite, `noindex` (balise + en-tête `X-Robots-Tag` dans `vercel.json`), pas d'`ignoreCommand`.

**Reprise du travail : lire `ZSEBI_PROJECT_STATE.md`** (état, décisions en attente, prochaine tâche).

## Commandes

```bash
cd clients/zsebi
npm install
npm run dev            # http://localhost:5195/
npm run build          # tsc --noEmit puis vite build (dossier dist/)
npm run check:mobile   # après le build : aucun défilement horizontal à 320–1024 px, pas d'erreur JS
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Tout le contenu **en hongrois** (source de vérité, lu aussi par les robots), SVG partagés, JSON-LD `Bakery` |
| `src/i18n.ts` | Traductions **anglaises** (`data-i18n`, `data-i18n-alt`, `data-i18n-aria`), choix mémorisé dans `localStorage` (`zsebi_lang`), `?lang=en` |
| `src/main.ts` | Lenis, menu mobile, rideau de chargement, apparitions au défilement, liste des produits, galerie + visionneuse, carte Google au clic |
| `src/styles.css` | Tout le style (variables en tête de fichier) |
| `public/fonts/` | Noto Serif Display, Inter, Cormorant Garamond (« & ») auto-hébergées (licences OFL jointes) |
| `public/img/` | Photos (voir ci-dessous) |

**Direction artistique** : fidèle à la référence Pinterest fournie (fond crème, pilules noires, énorme titre en minuscules en serif didone, « & » fantôme, badge à lauriers, cartes arrondies). Chaque section reprend ce langage.

## Ne rien inventer — ce qui est vérifié, ce qui reste à confirmer

Vérifié sur la fiche **Google Maps** le 9/12/2026 : adresse, **note 4,7 (259 avis)**, **ouvert tous les jours 8 h–17 h** (aussi écrit sur l'écriteau de la vitrine : « NYITVA MINDEN NAP 8–17 »), produits cités par Maps et par les avis (croissant, baszk sajttorta, cheesecake brownie, pisztáciás tekercs, pain de pommes de terre, bejgli, babka). Le téléphone et l'Instagram viennent de la demande de l'utilisateur.

**À faire confirmer par le client avant la mise en ligne**
- **Instagram `@zsebibudapest`** : le profil est introuvable (déconnecté). L'ancienne page « Zsebi » semble avoir été renommée « Déryné Kenyér » (`@deryne.kenyer`), qui est une autre marque : ne pas l'utiliser sans confirmation.
- **Histoire** (section « a név mögött ») : pop-up de l'Avent 2020 et nom venant d'un fox-terrier sauvé, d'après la presse (WeLoveBudapest, 30/11/2020). Les propriétaires ont pu changer depuis.
- **Noms exacts des produits** et descriptions (limitées à ce que montrent les photos). Aucun prix n'est affiché : les étiquettes de prix visibles sur quelques photos sont minuscules ; les photos du client les remplaceront.
- **Horaires les jours fériés**, note Google (4,7 / 259 : photo instantanée du 9/12/2026, à mettre à jour ou à retirer).
- **Section « A sütés művészete »** : texte **générique** sur le feuilletage (patience, couches, chaleur), **pas** une description du procédé de Zsebi (aucune durée, aucun beurre cité). À remplacer si le client fournit les vrais détails.
- Mentions légales / politique de confidentialité : à écrire **avec les vraies données de l'entreprise** (rien n'est inventé ici).

## Photos

Les images de `public/img/` sont **provisoires** : ce sont des photos de **clients de Zsebi publiées sur Google Maps** (droits d'auteur non cédés), recadrées pour chaque emplacement, **publiées dans ce dépôt à titre provisoire avec l'accord de l'utilisateur (10/12/2026)** ; la mention figure dans le pied de page. **À remplacer par les photos du client avant la mise en ligne (et retirer du dépôt).** Seule exception : le croissant du hero (`hero-croissants.webp`), qui ne vient pas de Maps : c'est un **détourage de la photo libre de droits Pexels n° 5436437** (« Croissant Bread on a Ceramic Plate », licence Pexels : usage libre, attribution non obligatoire), présentée comme **photo d'illustration** (mention dans le pied de page). Le nom du photographe n'a pas pu être relevé (la page Pexels n'est pas joignable depuis l'environnement de développement) : à ajouter dans le pied de page si on le souhaite. Cette photo ne montre pas les produits de Zsebi : à remplacer par une vraie photo du client. Ne **jamais** tirer ce croissant de l'image de référence Pinterest.

Pour remplacer une photo : déposer un fichier du même nom et du même ratio dans `public/img/` (WebP, ~80 % de qualité). Ratios attendus :

| Fichier | Ratio | Où |
|---|---|---|
| `story-1`, `story-2` | 4:5, 1:1 | Histoire |
| `p-croissant`, `p-pisztacia`, `p-sajttorta`, `p-brownie`, `p-kenyer` | 4:5 | Carte (sur mobile, recadrées en 4:3) |
| `craft-1` (1:1 ou 7:8), `craft-2` (4:5), `craft-3` (1:1) | | Art de la cuisson |
| `g-01` … `g-08` | tous ratios (galerie en colonnes) | Galerie : si les ratios changent, revoir l'ordre dans `index.html` pour garder des colonnes régulières |
| `shop-front` | ~5:4 | Arrière-plan du bouton « Térkép megnyitása » |
| `og.jpg` | 1200×630 | Aperçu des réseaux sociaux (mettre une URL absolue dans `og:image` et dans le JSON-LD à la mise en ligne) |
| `hero-croissants.webp` | WebP **détouré** (fond transparent), 1600×1328 (ratio 1,205 : deux croissants en V) — si le ratio change, ajuster `width`/`height` dans `index.html` et `left/top/width` de `.hero__img` (en `cqw`) dans `styles.css` | Hero |

Ajouter une photo à la galerie : une ligne `<li class="g">` dans `#gal` avec `width`/`height` réels, un `alt` hongrois et une clé `alt.gN` dans `src/i18n.ts`.

## Mise en ligne (à faire par l'utilisateur, une fois le client d'accord)

1. Vercel → nouveau projet depuis ce dépôt, **Root Directory `clients/zsebi`**, preset Vite, pas d'`ignoreCommand`.
2. Retirer le `noindex` (`<meta name="robots">` de `index.html` et l'en-tête dans `vercel.json`), ajouter `robots.txt` et `sitemap.xml`, URLs absolues pour `og:image` / JSON-LD.
3. Brancher le domaine choisi par le client (rien n'est acheté).
