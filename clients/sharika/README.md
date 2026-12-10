# SHARIKA Jewelry – site vitrine (démo)

Site de **SHARIKA Jewelry** (bijoux de cuivre faits main, Budapest XIII., Hegedűs Gyula u. 20/B). Projet **indépendant**
du site de l'agence : son propre `package.json`, son propre projet Vercel. Textes en hongrois, version anglaise (HU/EN).
Avant toute reprise : lire **`SHARIKA_PROJECT_STATE.md`** (« REPRENDRE SHARIKA »).

## Commandes
```bash
cd clients/sharika
npm ci               # installation (Lenis, Vite, TypeScript)
npm run dev          # http://localhost:5197/
npm run build        # tsc (strict) + vite build → dist/
npm run preview      # sert dist/ sur http://localhost:4197/
npm run check:mobile # (après build) contrôle du dépôt : aucun défilement horizontal 320–1024 px, erreurs JS, champs ≥ 16 px
```
`?lang=en` ouvre la version anglaise (le choix est mémorisé dans `localStorage`, clé `sharika_lang`).

## Où modifier quoi
| Quoi | Où |
|---|---|
| Textes hongrois, structure, images, liens | `index.html` (source de vérité ; plus de gabarit à régénérer) |
| Textes anglais, textes alternatifs, aria | `src/i18n.ts` (même clé que `data-i18n`, `data-i18n-alt`, `data-i18n-aria`) |
| Couleurs, typo, mise en page, points de rupture | `src/styles.css` |
| Chargeur, vidéo, menu, galerie, visionneuse, animations | `src/main.ts` |
| Photos | `public/img/<nom>-640|1024|1500.webp` (srcset dans `index.html`) |

**Toute nouvelle phrase = HU dans `index.html` ET EN dans `src/i18n.ts`.**

## Vidéo du hero (règle absolue du client)
La vidéo fournie **est le site** : elle occupe tout le haut de la page, bord à bord, sans cadre ni marge (décision du 10/12/2026) ;
le menu se superpose, le titre et les boutons sont dessous. `public/media/hero.mp4` est le flux de la vidéo fournie, **copié sans
réencodage** ; aucun filtre, calque, changement de vitesse ni recadrage du contenu ne doit être ajouté. Sur téléphone en portrait,
`hero-phone.mp4` (bande centrale de l'original, plus nette et plus légère) est servie à la place ; `hero-mobile.mp4` sert aux
téléphones en paysage / économie de données. Détails, mesures et pièges (barre « Aurel » incrustée sous le menu, bord noir de
l'enregistrement masqué) : `SHARIKA_PROJECT_STATE.md` §4. Pour remplacer la vidéo : voir §4 de ce fichier (il faut aussi
refaire `hero-phone.mp4`, `hero-mobile.mp4` et les deux images de départ, et recalibrer `--bar` dans `styles.css`).

## Déploiement (projet Vercel séparé)
Vercel → Add New → Project → dépôt ASB → **Root Directory `clients/sharika`** (le framework Vite et les en-têtes sont dans
`vercel.json`). Le site est en `noindex` (balise + en-tête) tant que la cliente n'a pas validé.

## Ce qui est vérifié, ce qui ne l'est pas
- Vérifié le 10/12/2026 : adresse, horaires (lun–jeu 11–16 h), fondatrice, comptes officiels, 2 avis Google, histoire (publications
  publiques de la fondatrice). Rien d'autre n'est affirmé : **pas de prix, pas de noms de pierres, pas de statistiques.**
- À confirmer avec la cliente : reformulations « Rólunk » / « A réz művészete », publication des avis, droit d'usage des photos
  (toutes publiées par elle sur Google Maps), e-mail public, horaires.
- Pas de page « Impresszum » ni de téléphone : données inconnues, ne rien inventer.
