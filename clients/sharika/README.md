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
`public/media/hero.mp4` est le flux de la vidéo fournie, **copié sans réencodage** ; aucun filtre, calque, recadrage ni
changement de vitesse ne doit être ajouté (CSS : `object-fit: contain` dans un cadre 16:9, rien d'autre). Détails de
l'implémentation et des vérifications : `SHARIKA_PROJECT_STATE.md` §4. Pour remplacer la vidéo : déposer le nouveau fichier
sous `public/media/hero.mp4` (+ une version 1280×720 `hero-mobile.mp4` et l'image 0 en `hero-poster.webp`), vérifier le
rapport 16:9 ; le code n'a pas à changer.

## Déploiement (projet Vercel séparé)
Vercel → Add New → Project → dépôt ASB → **Root Directory `clients/sharika`** (le framework Vite et les en-têtes sont dans
`vercel.json`). Le site est en `noindex` (balise + en-tête) tant que la cliente n'a pas validé.

## Ce qui est vérifié, ce qui ne l'est pas
- Vérifié le 10/12/2026 : adresse, horaires (lun–jeu 11–16 h), fondatrice, comptes officiels, 2 avis Google, histoire (publications
  publiques de la fondatrice). Rien d'autre n'est affirmé : **pas de prix, pas de noms de pierres, pas de statistiques.**
- À confirmer avec la cliente : reformulations « Rólunk » / « A réz művészete », publication des avis, droit d'usage des photos
  (toutes publiées par elle sur Google Maps), e-mail public, horaires.
- Pas de page « Impresszum » ni de téléphone : données inconnues, ne rien inventer.
