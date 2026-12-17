# Anthony Saez — refonte complète (17/12/2026)

Site personnel, **hors formules**. Brief complet de l'utilisateur : 4 univers, 5 services, EN/FR/HU. Toutes les étapes validées d'avance par l'utilisateur le 17/12 (« je vais dormir, je veux que ce soit prêt »). **La mise en ligne reste soumise à son accord.**

Sauvegarde d'avant refonte : `Bureau\Anthony Saez\_sauvegarde-site-2026-12-17\` (archive, correctif des changements non enregistrés, commit de départ `38a096e`). Originaux convertis : `Bureau\Anthony Saez\_originaux-pour-le-site\`.

## Audit (site en ligne = version de `main`, sans les changements du 16-17/12)
- Premier écran : portrait détouré et mot « STUDIO » rouge ; **aucune photo de son travail**.
- Look d'agence générique (rouge sur noir, Anton, pastilles de compétences, cartes numérotées).
- Images d'illustration fabriquées (séjour, bar, immeuble) affichées pour les services.
- Pied de page : « images provisoires » alors que les photos sont vraies.
- Galeries : toutes les photos en vrac, textes alternatifs « Photo 1 sur 44 », une seule taille d'image.
- Originaux HEIC jusqu'à 5712 px, non exploités (le site servait 1800 px).
- Vrais **avant/après** présents dans les originaux, non mis en valeur.
- Liens `/portfolio#real-estate/` cassés ; canonique sans « www » alors que le site sert « www » (308).
- `noindex` sur tout le site (voulu tant qu'il n'est pas lancé).

## Direction : « Quatre salles, une même lumière »
Le site est une exposition. L'accueil est le hall (photos plein écran), chaque univers est une salle avec sa couleur de mur et son accrochage. Signature : la « mise au point » d'entrée de l'accueil (flou léger et surexposition qui se résolvent). Jetons, typographies et mouvements : `DESIGN.md`.

| Salle | Mur | Accrochage |
|---|---|---|
| I Home Staging | plâtre clair | grille d'architecte, avant/après en diptyque, films, chantier |
| II Portraits & Models | terre d'ombre | colonnes décalées, grands formats verticaux |
| III Landscapes | bleu de crépuscule | panoramas plein cadre, beaucoup d'air |
| IV Art of Nude | noir | une colonne, sculpture de lumière ; **aucune photo tant qu'il n'en a pas fourni** |

Références lues (textes seulement) : Nadav Kander (séries nommées, légendes cohérentes), Iwan Baan (liste de projets sobre), Cereal (peu de grandes catégories).

## Règles fixées
- Jamais de photos du dossier « Drive AJKAI portraits » (pr09re55) ni de Zita.
- « Home Staging » reste le nom de la 1re salle (demande d'Anthony du 13/12).
- Rien d'inventé : ni lieux, ni clients, ni prix (prix = `content/prices.json`, issus de son mail).
- Art of Nude : modèles adultes, accord écrit et droits de publication avant toute image.

## État (17/12, soir)
La refonte a été **fusionnée dans `main` le 17/12 à 18 h 39 (PR n° 168)** et déployée par le projet Vercel « anthony-saez » (toujours `noindex`).

**Chargement d'entrée « mise au point » (demande d'Anthony, 17/12 soir, local, pas encore commité)** : cadre de visée qui se resserre sur le nom, nom flou qui cherche sa netteté, verrouillage doré quand la police et la première photo sont prêtes (1,7–5,2 s), puis ouverture sur l'accueil. Une fois par session ; `?intro` le rejoue ; jamais avec « réduire les animations » ni sans JavaScript ; un clic le passe. Détails : `DESIGN.md` (« Mouvement »). Piège rencontré : la classe posée sur `<html>` ne doit pas porter le nom de l'élément (`ent-on` / `ent-leave` sur `<html>`, `.entrance` sur l'écran), sinon la page se masque elle-même.

## État (17/12, matin)
Refonte terminée **en local** (depuis : fusionnée, voir ci-dessus).

Vérifié : construction et types ; 42 pages (liens, ancres, fichiers, titres, descriptions, hreflang, images de partage, textes alternatifs) ; aucune erreur JavaScript ; visionneuse (clavier, balayage), menu téléphone, langues, formulaire (envoi simulé, rien n'est parti), animations réduites, affichage sans JavaScript ; captures 375 et 1440 px relues ; garde-fou mobile/tablette `scripts/check-mobile.mjs` (29 pages × 6 tailles, aucun débordement).

Non vérifié : envoi réel du formulaire (activation FormSubmit), appareils réels (iPhone, Safari), note Lighthouse.

## À confirmer par Anthony
1. Les deux paires avant/après (IMG_9439 → FullSizeRender ; IMG_9443 → IMG_8073).
2. Les paysages aux noms de fichiers en UUID (lune sur le château, etc.) sont-ils bien ses photos ?
3. Quelle photo le palmier (IMG_5397) devait-il remplacer ? (ajouté aux paysages)
4. Photos Art of Nude (accord écrit du modèle) et suite des portraits.
5. Avant/après IA en 3 styles : attend la liaison Figma → Weave.
