# ZSEBI — état du projet (REPRENDRE ICI)

> Dernière mise à jour : 10/12/2026 vers 03 h 10 (Budapest). Branche de travail : `claude/project-thread-y3oa50` (PR ouverte à la fin de cette étape : voir GitHub / `gh api repos/AiStudioBudapest/ASB/pulls?head=AiStudioBudapest:claude/project-thread-y3oa50`).
> **L'utilisateur a répondu (10/12, 00 h 46) : option A « Photos Maps + croissant Pexels ».** Photos Maps : publication provisoire APPROUVÉE (commitées). Croissant du hero : **fait** (photo Pexels 5436437 détourée, intégrée, testée). Il reste : surveiller la PR, retirer l'hôte `images.pexels.com` de l'environnement (§ 10), nom du photographe à ajouter si possible.
> Ce fichier est la mémoire du projet : à mettre à jour à chaque étape terminée.

## 0. Règles de reprise (à suivre dans cet ordre)

1. Lire ce fichier en entier, puis `README.md` du dossier s'il existe.
2. `cd /home/user/ASB && git status && git log --oneline | head` : vérifier ce qui est réellement fait (ne pas se fier à ce fichier seul).
3. Ne **jamais** recommencer le site de zéro : tout est dans `clients/zsebi/` (voir § 4).
4. Reprendre à « PROCHAINE TÂCHE EXACTE » (§ 12).
5. Fin de session : mettre ce fichier à jour, committer et pousser sur la branche de travail.

## 1. Le projet

Site vitrine **premium** (démo pour un client potentiel) de **ZSEBI**, pékerie/pâtisserie artisanale, **Pozsonyi út 22, 1137 Budapest** (Újlipótváros, XIII. ker.).
Instagram donné par l'utilisateur : `@zsebibudapest` (⚠ non retrouvé, voir § 9). Téléphone donné : `+36 1 225 1407`.
Dépôt public `AiStudioBudapest/ASB`, dossier `clients/zsebi/`, futur **projet Vercel séparé** (Root Directory `clients/zsebi`, preset Vite, `noindex`, pas d'`ignoreCommand`).
Flux habituel : on ouvre une PR, Vercel fait un aperçu, **l'utilisateur fusionne lui-même**. Règle de l'utilisateur (6/12) : **avant d'ouvrir une PR longue, montrer un aperçu et attendre son feu vert.**

Consignes absolues du brief :
- **Le croissant est la signature visuelle centrale.** Site « agence haut de gamme ».
- **AUCUNE 3D** (pas de three.js/R3F/WebGL). Seulement du mouvement discret : défilement doux, apparitions, survols, transitions.
- **Rien d'inventé** : pas de prix, d'ingrédients, d'horaires, de récompenses, de témoignages non vérifiés. Photos : officielles → Instagram → façade/intérieur → photos complémentaires de qualité **avec droits d'usage** ; ne jamais présenter les produits d'un concurrent comme ceux de Zsebi.
- Sections : A hero, B notre histoire, C pâtisseries signature, D l'art de la cuisson, E galerie, F venir nous voir (adresse, horaires vérifiés, téléphone, itinéraire Google Maps, Instagram), G pied de page. Responsive mobile + desktop, SEO, accessibilité, liens qui marchent, test visuel, site complet (pas seulement l'accueil).
- Langue : **hongrois par défaut + bouton EN** (décision annoncée à l'utilisateur).

## 2. Direction artistique — référence Pinterest (OBLIGATOIRE, tout le site doit en partager le look)

Image « Croissanté – Artisan Bakery » (fournie par l'utilisateur, **ne jamais la committer ni publier ses croissants**) : fond crème, barre de nav en pilules noires, boutons ronds Instagram / épingle de carte, petit libellé en capitales « ARTISAN CROISSANTS », énorme titre en minuscules, serif didone (« freshly baked »), immense « & » fantôme pâle derrière deux croissants détourés, badge à lauriers, bouton pilule noir, deux cartes arrondies de statistiques.
Traduction dans le site : crème `#fcf5ed`, encre `#16110f`, ambre `#b8782d`, serif **Noto Serif Display**, sans **Inter**, « & » en **Cormorant Garamond italique**, pilules fines, cartes arrondies (26–28 px), grands titres `.d-l` en minuscules, libellés `.eyebrow` en capitales + filet `.rule`.

## 3. Technologies

Vite 8 + TypeScript 6, **vanilla TS** (pas de React), **Lenis** (défilement doux : souris uniquement, pas en reduced-motion), CSS pur. Polices auto-hébergées `public/fonts/*.woff2`. Hero desktop (≥ 1000 px) en unités `cqw` dans `.stage{container-type:inline-size}` ; en dessous, mise en page empilée.
i18n : le hongrois est dans le HTML (source de vérité, vu par les robots) ; l'anglais est dans `src/i18n.ts` (`data-i18n`, `data-i18n-alt`, `data-i18n-aria`), choix mémorisé dans `localStorage` `zsebi_lang`, `?lang=en`.
Animations : rideau de chargement → `html.is-ready` → titre masqué ligne par ligne → `is-live` (parallaxe `--py`) ; `.reveal` / `.reveal-img` (voile qui se lève) ; lightbox `<dialog>` ; carte Google chargée **seulement au clic**.

## 4. Fichiers

Dans le dépôt (`clients/zsebi/`) : `package.json` (scripts `dev`, `build` = `tsc --noEmit && vite build`, `preview`, `check:mobile`), `vite.config.ts` (port 5195), `tsconfig.json`, `vercel.json` (noindex), `index.html`, `src/main.ts`, `src/i18n.ts`, `src/styles.css`, `public/favicon.svg`, `public/fonts/*`, `.github/workflows/mobile-check.yml` (étape « Site client Zsebi » à la racine du dépôt), ce fichier.
Photos : `clients/zsebi/public/img/*` est commité (accord de l'utilisateur du 10/12, § 8), y compris `hero-croissants.webp` = **détourage de la photo libre de droits Pexels 5436437** (1600×1328 ; photo d'origine, script `cutout2.py` et mode d'emploi dans `/mnt/project-files/zsebi/hero-pexels/`). **Ne jamais** fabriquer un croissant publiable à partir de l'image de référence Pinterest.
Sources des photos (captures de Google Maps) : `/mnt/project-files/zsebi/photos-source/` (23 PNG + `make_images.py`, persistant). Aperçus déjà envoyés : `/mnt/project-files/zsebi/apercu/`.
Régénérer les images : `python3 /mnt/project-files/zsebi/photos-source/make_images.py clients/zsebi/public/img` (le script lit ses PNG dans `zsebi-src/` à côté de lui : adapter `SRC` si besoin).

## 5. Fait (vérifié)

- Site complet commité sur la branche (code + README + ce fichier) : hero fidèle à la référence, histoire « a név mögött », carte (5 produits sans prix), art de la cuisson (texte générique), galerie en colonnes + visionneuse, visite (8 h–17 h, carte au clic), pied de page, menu mobile, HU/EN, rideau de chargement, JSON-LD `Bakery` avec horaires.
- Photos réelles recadrées pour tous les emplacements, générées dans `public/img/` et commitées le 10/12 après accord ; sauvegarde dans `/mnt/project-files/zsebi/img-generated/`.
- Tests passés (10/12) : `npm run build`, `npm run check:mobile` (6 tailles), 7 tailles × HU/EN sans débordement ni erreur (320 → 1920), tous les liens et ancres, menu mobile, visionneuse (flèches, Échap, retour du focus), mouvement réduit, textes EN. Menu complet desktop à partir de 1140 px (burger en dessous).
- Aperçus envoyés à l'utilisateur (10/12, ~01 h 15) : `/mnt/project-files/zsebi/apercu/` (`00-page-complete-ordinateur.jpg` à `11-accueil-anglais.png`). Ils montrent encore l'ancien croissant **provisoire** (tiré de l'image Pinterest, jamais publié). Aperçus du croissant définitif : `v2-accueil-ordinateur.png`, `v2-accueil-tablette.png`, `v2-accueil-mobile.png`.
- Hero définitif (10/12 ~03 h) : croissants Pexels intégrés. Desktop (≥ 1000 px) : `.hero__img { left: 47.5cqw; top: 9.2cqw; width: 52cqw }` (cartes de stats au-dessus de la pointe du croissant gauche, badge Újlipótváros dégagé) ; empilé (< 1000 px) : `width: min(104%, 600px)`, centré (`justify-self:center`), plus de marges négatives. `alt` HU « Két aranyló, réteges croissant » / EN « Two golden, flaky croissants » ; pied de page : « A nyitóoldali croissant-fotó illusztráció (Pexels, ingyenes licenc) » (HU + EN). Re-testé : build, `check:mobile` (6 tailles), 7 largeurs × HU/EN (aucun débordement ni erreur), liens, menu, visionneuse, mouvement réduit.

## 6. Faits vérifiés (Google Maps, vus le 9/12/2026) et points à confirmer

Vérifié : nom « Zsebi », catégorie « Dessert shop », **note 4,7 (259 avis)**, adresse Pozsonyi út 22 1137, **ouvert tous les jours 8 h–17 h** (confirmé aussi par l'écriteau de la vitrine « NYITVA MINDEN NAP 8–17 »), sur place + à emporter, paiement carte/NFC. Produits listés par Maps : croissant (populaire), cheesecake brownie, parmesan roll, chocolate chip cookie, assorted pastries & cakes, petits pains persil-ail (« perecz »), bejgli, burgonyás kenyér (pain de pommes de terre), meringue. Avis : croissant, baszk sajttorta, brownie, pisztáciás tekercs, croissant aux amandes, babka, bejgli, pâtisserie feuilletée.
**À confirmer avec le client** : histoire (pop-up de l'Avent 2020, nom venant d'un fox-terrier sauvé — vient de la presse WeLoveBudapest 30/11/2020 ; propriétaires possiblement changés), noms exacts des produits, horaires fériés, compte Instagram, droits des photos. **Ne jamais afficher de prix** (les photos montrent des étiquettes de prix : les éviter ou les recadrer).

## 7. Photos : affectation (cf. `make_images.py`)

story-1 f00 · story-2 m00 (tableau « Hello Zsebi! ») · p-croissant f30 · p-pisztacia f05 · p-sajttorta f19 · p-brownie f45 · p-kenyer f33 · craft-1 f35 · craft-2 f16 · craft-3 f24 · shop-front f06 · og f30 · galerie g-01 f38, g-02 f49, g-03 f34, g-04 f02, g-05 v01, g-06 f04, g-07 f10, g-08 f09.
Galerie : passer en **colonnes type masonry** (`columns: 2/3`, tuiles à leur vrai ratio, `break-inside: avoid`), ordre DOM calculé pour des colonnes régulières : `g-01, g-07, g-05, g-08, g-04, g-06, g-02, g-03`.
Les photos sont des **photos de clients de Google Maps (droits d'auteur non cédés)** : publication provisoire dans le dépôt approuvée par l'utilisateur le 10/12 (§ 8) ; à remplacer par les photos du client avant la mise en ligne.

## 8. Décisions de l'utilisateur

**Réponse du 10/12 (00 h 46 Budapest) à la carte « Choisir les photos de la démo Zsebi » : option A « Photos Maps + croissant Pexels ».**

1. **Photos Google Maps** : publication provisoire dans le dépôt public **approuvée** (mention dans le README et le pied de page ; à remplacer par les photos du client avant la mise en ligne ; `noindex` conservé). Commit `fc2116e`. Copie de sauvegarde : `/mnt/project-files/zsebi/img-generated/`.
2. **Croissant du hero** : photo libre de droits **Pexels 5436437** (« Croissant Bread on a Ceramic Plate », licence Pexels), présentée comme **photo d'illustration**. FAIT : l'utilisateur a approuvé sur une carte l'ajout de `images.pexels.com` à l'environnement « Default » (la session ne pouvait pas basculer sur un environnement dédié) ; la photo a été téléchargée puis détourée. **À faire : retirer `images.pexels.com`** de « Default » (`update_environment` avec `remove_allowed_hosts`, carte d'approbation). L'environnement « ASB », créé par erreur de méthode et inutilisé, peut être supprimé par l'utilisateur dans les réglages (aucun outil pour le supprimer).
3. À signaler (déjà dit à l'utilisateur) : Instagram `@zsebibudapest` introuvable ; note 4,7 (et non 4,8) ; horaires 8–17 confirmés ; histoire à faire confirmer.

## 9. Problèmes et blocages connus

- `curl` vers `commons.wikimedia.org` : refusé par le proxy (hôte non autorisé). `images.pexels.com` : autorisé temporairement (§ 8-2) ; `www.pexels.com` reste **non autorisé** (le nom du photographe n'a donc pas pu être relevé : ne pas élargir l'accès pour ça, demander à l'utilisateur de le lire sur https://www.pexels.com/photo/5436437/ ou ouvrir la page dans son Chrome).
- Instagram `instagram.com/zsebibudapest/` : « profil non disponible » (déconnecté). L'ancienne page Zsebi a été renommée « Déryné Kenyér » (`@deryne.kenyer`, autre marque) : ne pas l'utiliser comme celle de Zsebi.
- Chrome de l'utilisateur utilisé pour les photos : identifiant `fda41794…` (affiché « Browser 2 » dans l'extension).
- Contrôle automatique : ne pas arrêter un processus que je n'ai pas lancé ; un serveur Vite (port 5195) peut tourner en tâche de fond.

## 10. Reste à faire

1. ✅ Photos Maps commitées (accord de l'utilisateur du 10/12).
2. ✅ Croissant du hero (Pexels) téléchargé, détouré, intégré, testé.
3. ✅ Build + `check:mobile` + QA locale passés ; commit, push, **PR ouverte** (assignée à AiStudioBudapest, revue demandée, `subscribe_pr_activity`). **L'utilisateur fusionne lui-même** ; le contrôle mobile GitHub dure ~43 min (PR rouge = ne pas fusionner, corriger).
4. **Retirer `images.pexels.com`** de l'environnement « Default » (§ 8-2) — carte d'approbation ; ne pas le faire pendant un travail en cours (l'appel attend le clic de l'utilisateur).
5. Facultatif : nom du photographe Pexels dans le pied de page (§ 9).
6. Après fusion : l'utilisateur crée le projet Vercel (Root Directory `clients/zsebi`, preset Vite, pas d'`ignoreCommand`). Avant la mise en ligne publique : remplacer les photos Maps par celles du client, confirmer l'histoire / Instagram / horaires fériés, mentions légales avec les vraies données, retirer le `noindex` (voir README).

## 11. Textes vérifiés à appliquer (hongrois dans le HTML, anglais dans `i18n.ts`)

- Hero : carte note **4,7** + « 259 Google-vélemény » ; JSON-LD : `openingHoursSpecification` tous les jours 08:00–17:00 (pas d'`aggregateRating`, pas de prix).
- Histoire : titre « a név / mögött » ; p1 adresse ; p2 pop-up 2020 + fox-terrier (à confirmer) ; p3 « croissant, brownie, baszk sajttorta, kenyér ».
- Carte (5 produits, sans prix) : Croissant · Pisztáciás tekercs · Baszk sajttorta · Cheesecake brownie · Kenyér (burgonyás kenyér…). Descriptions limitées à ce que montrent les photos.
- Art de la cuisson : texte **générique** sur le feuilletage (pas de promesse sur le procédé de Zsebi) — à signaler dans le README.
- Galerie : sous-titre « Pillanatok a Zsebiből » (supprimer « kis sütő », inventé) ; alt réels HU/EN sur chaque photo.
- Visite : « Minden nap 8:00–17:00 ».
- Pied de page : mention « photos provisoires (contributions d'utilisateurs de Google Maps), à remplacer par celles du client ».

## 12. PROCHAINE TÂCHE EXACTE

Surveiller la PR (checks GitHub ~43 min, commentaires/revue de l'utilisateur) et corriger ce qui est demandé **sur la même branche**. Puis § 10-4 (retirer `images.pexels.com`). Ne **jamais** committer un croissant tiré de l'image de référence Pinterest. Ne pas inventer de données (prix, avis, récompenses). Après chaque push sur la PR, le contrôle mobile redémarre : regrouper les retouches.
État du code : tout est commité et poussé (voir `git log`) ; `git status` propre.
