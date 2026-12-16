# HANDOFF — The Dosa Story + Lehel Vendéglő (formule Presztízs)
Dernière mise à jour : 16/12/2026. Même contenu dans `clients/dosa-story/HANDOFF.md` et `clients/lehel-vendeglo/HANDOFF.md`. Mettre les deux à jour ensemble.

## Mission
Deux sites distincts, formule **Presztízs** (199 900 Ft) : 2 pages, 2 langues (HU défaut + EN), galerie, réservation (formulaire de demande), formulaire de contact, responsive, SEO de base. Rien de Prémium/Ultra (pas de blog, avis, 3D, vidéo, boutique, disponibilités). HTML autonome (convention Presztízs : un `index.html`, objet `T` hu/en, routage `#/` et `#/kapcsolat`, polices auto-hébergées dans `fonts/`, `vercel.json` noindex). Deux validations seulement : **V1 faite et acceptée (15/12)** ; **V2 = avant toute mise en ligne** (ne rien déployer/pousser sans accord).

## Décisions validées (V1)
- Dosa Story : DA « petit déjeuner de Chennai » — orange curcuma, crème de riz, brun café, vert feuille de curry ; Fraunces (titres) + DM Sans ; motif **kolam** ; photos serrées et chaudes ; hero asymétrique avec cadre en arche.
- Lehel : DA « table de cantine de quartier » — rouge nappe, blanc cassé, vert bouteille, laiton ; Roboto Slab + Figtree ; motif **carreau vichy** en bordure ; menu du jour mis en avant sous le hero ; mise en page rectangulaire à gauche (volontairement différente).
- Réservation Dosa Story : l'Instagram dit « walk-ins only » → **formulaire de demande pour groupes uniquement** + mention claire que les couverts individuels sont sans réservation + lien Foodora.
- Lehel : formulaire de demande de réservation (groupes/événements) + appel direct. Langues HU/EN.
- Photos : **cases « FOTÓ »** en attendant les photos des clients (ne rien télécharger d'Instagram/Facebook/autre établissement). Lightbox prête pour de vraies `<img>`.
- Formulaires : `formsubmit.co/ajax/aistudiobudapest@gmail.com` pendant la démo ; à remplacer par l'e-mail du client à la livraison (activation par e-mail de formsubmit obligatoire à la 1re soumission). Lehel : aucun e-mail client connu.
- Prix Dosa : **non affichés** (seuls prix connus = Foodora, peuvent différer du sur place) → lien vers Foodora.
- Lehel menu : pas de plats inventés ; renvoi vers l'offre hebdo (Facebook) et la carte `.xlsx` de leur ancien site.

## Données vérifiées
Dosa Story : Aradi utca 41, 1062 Budapest (VI) ; +36 70 747 0918 ; goodvibeskft@gmail.com ; Instagram @thedosastory_ ; Facebook « The Dosa Story » ; Foodora https://www.foodora.hu/restaurant/kedn/the-dosa-story ; couple Mahgul et Yashwant ; végétarien, sans gluten, options végan (certains plats au ghee, huile sur demande) ; café MTRM Roast. Horaires : mar–sam 11–21, dim 11–19 (sources contradictoires pour le dimanche : **à confirmer**), fermé lundi.
Lehel Vendéglő : Lehel u. 17/d, 1134 Budapest (XIII) ; +36 20 913 2327 ; H–P 11:00–16:00 ; site actuel http://lehel-vendeglo.hu ; Facebook https://www.facebook.com/Lehel-Vend%C3%A9gl%C5%91-1648015122150475/ ; « mindennap változatos menü, à la carte (magyaros ételek, házias ízek) ».

## État
- [x] Recherche, V1 validée, polices copiées (`fonts/`), `vercel.json` noindex, dossiers créés.
- [x] `clients/dosa-story/index.html` (écrit, corrections de contraste faites ; NON testé)
- [x] `clients/lehel-vendeglo/index.html` (écrit ; NON testé)
- [x] favicon SVG des deux ; [ ] README de chaque client
- [x] Tests faits le 15/12 (serveur local port 5190) : 2 pages × 2 langues, navigation, formulaire (requête interceptée, vraie réception NON testée), menu à onglets, 320/375/430/768 sans débordement horizontal, console sans erreur, Lighthouse mobile A11y 96-100 / BP 100 (SEO 60 = noindex voulu). Corrections faites : contraste boutons/eyebrow, cibles tactiles ≥44 px, nom accessible du logo. Non fait : tablette 1024, paysage, Lighthouse perf (trace), test avec vraies photos : 2 pages × 2 langues, nav, formulaires (requête réelle interceptée), galerie, liens, mobile 320/375/430/768/1024, console, Lighthouse, `node scripts/check-mobile.mjs --dir clients/<nom>` (voir le script pour le bon usage)
- [ ] Présenter V2 (captures + rapport + points ouverts) puis ATTENDRE l'accord avant tout déploiement.

## À signaler à l'utilisateur en V2
Photos manquantes ; horaires dimanche Dosa ; e-mail Lehel inconnu ; pages légales/Impresszum impossibles sans données d'entreprise (ne rien inventer) ; liens externes vers l'ancien site de Lehel (carte xlsx) fragiles ; ajouter les 2 projets à la liste `PAGES`/dirs du garde-fou mobile si besoin ; fiches clients dans le coffre Obsidian `Studio/Clients` à créer en fin de projet.


## Prochaine étape
Présenter la V2 à l'utilisateur et ATTENDRE son accord avant tout déploiement. Ensuite : retirer noindex, brancher e-mails clients, photos, domaines, fiches clients Obsidian (`Studio/Clients`).

## Aperçu privé Vercel (15/12)
Branche `preview/dosa-lehel` poussée sur GitHub (commit f2b29d9, contient seulement `clients/dosa-story` et `clients/lehel-vendeglo`, depuis origin/main). Création des projets Vercel par l'API **refusée (403)** : à créer à la main dans le tableau de bord (équipe ASB) — projets `dosa-story` (Root Directory `clients/dosa-story`) et `lehel-vendeglo` (Root Directory `clients/lehel-vendeglo`), dépôt AiStudioBudapest/ASB, Framework « Other », pas de build, Vercel Authentication activée, branche `preview/dosa-lehel` pour l'aperçu. Ensuite lire l'URL de déploiement. Si les fichiers changent : les recopier dans le worktree (ou une nouvelle branche) et repousser.

## Aperçu privé Vercel : FAIT (15/12)
Projets créés via l'interface Vercel (équipe asb17) : `asb-dosa-story` → https://asb-dosa-story.vercel.app et `asb-lehel-vendeglo` → https://asb-lehel-vendeglo.vercel.app. Source : branche GitHub `dosalehel` (même commit f2b29d9 que `preview/dosa-lehel` ; le nom sans « / » est nécessaire à l'import Vercel). Deployment Protection réglée sur « All Deployments » (sinon l'alias court *.vercel.app était public) : vérifié 302 vers la connexion. Le connecteur Vercel de Claude ne voit pas ces projets (lecture limitée à 3 projets, 403 en écriture). Pour mettre à jour l'aperçu : pousser les changements sur la branche `dosalehel`. Corrections faites APRÈS ce commit (le aria-label du logo etc.) : vérifier qu'elles sont bien dans la branche.

## Photos : FAIT (15/12, 2e demande de l'utilisateur)
`img/` : 8 WebP Unsplash par site (hero, section histoire/rólunk, 6 de galerie), intégrés avec alt HU/EN (`data-alt` + clés `heroAlt/storyAlt|aboutAlt`), note « illustrations » sous la galerie. Dosa : hero en arche, galerie arches alternées. Lehel : photo + carte horaires qui se chevauchent, bento 6 cases complet (les 2 dernières en `span 2`, piège : la classe `.hp` est déjà le champ anti-spam du formulaire). Testé : 1280 et 375 px, HU/EN, visionneuse, aucune image cassée, aucun défilement horizontal. Non testé : 320 px, Lighthouse performance. Les vraies photos du client restent à demander.

## Photos : sélection revue (16/12)
8 images remplacées (mêmes noms de fichiers, Unsplash) : Dosa `histoire`, `g2`, `g5` (l'ancienne g5 était un rajma-riz, cuisine du Nord) ; Lehel `hero`, `g3`, `g4`, `g5`, `g6` (bortsch, soupe à l'anis/citron vert, etc.). Alt HU/EN à jour, sources et auteurs dans chaque README. Les points « cases FOTÓ » plus haut sont périmés. Modifications locales, non commitées ni poussées : l'aperçu Vercel montre encore les anciennes. Les vraies photos des clients restent à demander.
