# Anthony Saez — site portfolio (photo · film · property styling)

Site statique **Next.js + React + TypeScript + Tailwind**, en 3 langues : anglais (par défaut, à la racine `/`), français (`/fr/`) et hongrois (`/hu/`). Projet Vercel **séparé** de celui d'AiStudioBudapest (comme `clients/pr09re55`).

## Voir le site

```bash
cd clients/anthony-saez
npm install
npm run dev        # http://localhost:3000
npm run build      # génère le site complet dans out/
```

## Les photos (le plus important)

Toutes les photos affichées sont de vraies photos d'Anthony, réparties en quatre salles : Home Staging, Portraits & Models, Landscapes, Art of Nude (aucune photo pour l'instant).

| Fichier | Rôle |
|---|---|
| `content/photo-meta.json` | le catalogue : une ligne par photo (source, salle, chapitre, niveau A/B/C/D/X, texte alternatif EN/FR/HU). `X` = gardée mais non affichée. `pairs` = les avant/après |
| `tools/build-photos.mjs` | fabrique les images web (AVIF + WebP, 640 à 2400 px), `content/photos.json`, `content/inventory.md` et les images de partage |
| `public/photos/` | les images fabriquées (ne pas les modifier à la main) |

**Ajouter une photo** : déposer l'original (JPEG/PNG) dans le dossier des originaux (hors dépôt, sous-dossiers `app/`, `land/`, `mail/`, `port/`), ajouter sa ligne dans `photo-meta.json`, puis `node tools/build-photos.mjs <dossier des originaux>`. Les originaux HEIC doivent d'abord être convertis en JPEG. Rien n'est modifié dans les originaux et la géolocalisation n'est pas recopiée.

Le portrait détouré d'Anthony (`public/images/site/anthony-cutout.webp`) reste utilisé sur l'accueil et « À propos ». Les anciennes images d'illustration de `public/images/` ne sont plus affichées.

**Art of Nude** : modèles adultes uniquement, accord écrit et droits de publication obtenus **avant** d'ajouter une image.

## Les vidéos

Les quatre visites filmées sont listées dans `content/projects/interiors.json` (`film.videos`), avec leur image d'attente. Elles ne se chargent qu'à la demande.

## Voir le site construit

```bash
npm run build && node tools/serve.mjs   # http://localhost:4190
```

## Chargement d'entrée

À la première page d'une session, un écran « mise au point » précède le site (voir `DESIGN.md`, « Mouvement »). Il ne revient pas tant que l'onglet reste ouvert. Pour le revoir : ajouter `?intro` à l'adresse (`http://localhost:4190/fr/?intro`). Il est absent avec « réduire les animations » et sans JavaScript.

## Réglages (`content/site.json`)

| Champ | Rôle |
|---|---|
| `baseUrl` | adresse finale du site (SEO, sitemap, aperçus) — à mettre à jour avec le vrai domaine |
| `email`, `phone`, `instagram` | affichés dans le pied de page et la page Contact **seulement s'ils sont remplis** (rien n'est inventé) |
| `formEndpoint` | adresse qui reçoit le formulaire de contact (voir ci-dessous) |
| `analytics.googleAnalyticsId` | identifiant `G-XXXXXXX` pour activer Google Analytics |
| `analytics.googleSearchConsoleToken` | code de vérification Google Search Console |

## Formulaire de contact

Le formulaire vérifie les champs (nom, e-mail, message) et envoie en JSON vers `formEndpoint` (FormSubmit, réglé sur l'adresse d'Anthony). **Au premier message reçu, FormSubmit envoie un e-mail d'activation à cliquer.** Si `formEndpoint` est vide, le formulaire passe en mode aperçu : il affiche un message clair et n'envoie rien.

## Modifier les textes

Chaque texte existe en `en`, `fr`, `hu` : toujours modifier les trois.

- `content/copy.json` : salles, chapitres, avant/après, démarche, Art of Nude, les cinq services.
- `content/i18n/*.json` : menu, formulaire, À propos, titres des pages.
- `content/prices.json` : les prix en forints, sans mention de TVA (issus du mail d'Anthony).
- `content/texts.json` : les phrases d'accroche fournies par Anthony.

## Règles de contenu

Ne jamais inventer de clients, avis, récompenses ni références. Business & Corporate et Hospitality & Gastronomie sont présentés comme des **services en développement** : aucune image ni faux projet tant qu'il n'y a pas de vrais travaux.

## SEO

Titres et descriptions par page et par langue, liens `hreflang`, `canonical`, Open Graph, données structurées (ProfessionalService, Budapest), `sitemap.xml`, `robots.txt`, textes alternatifs, chargement différé des images. Le site est en `noindex` (en-tête dans `vercel.json`) **tant qu'il n'est pas lancé** : retirer le bloc `headers` de `vercel.json` au lancement.

## Publier (Vercel)

1. Fusionner la PR sur GitHub (« Merge pull request » puis « Confirm merge »).
2. Sur vercel.com : **Add New… → Project**, choisir le dépôt `AiStudioBudapest/ASB`.
3. **Root Directory** : `clients/anthony-saez`. Le reste est lu dans `vercel.json` (Next.js détecté automatiquement). Cliquer **Deploy**.
4. Domaine : **Settings → Domains**, ajouter le domaine acheté, puis recopier chez le vendeur les réglages DNS que Vercel affiche. Mettre ce domaine dans `baseUrl`.
5. Au lancement : retirer le `noindex`, ajouter le site dans Google Search Console (jeton dans `site.json`), envoyer `/sitemap.xml`.

## Contrôle mobile / tablette

```bash
npm run build && node ../../scripts/check-mobile.mjs --dir out
```
Le même contrôle tourne automatiquement sur chaque PR (`.github/workflows/mobile-check.yml`). Toute grille doit rester une colonne sur mobile (règle de base dans `app/globals.css`) ; ne pas retirer.
