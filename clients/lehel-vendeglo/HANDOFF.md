# HANDOFF — The Dosa Story + Lehel Vendéglő (formule Presztízs)
Dernière mise à jour : 15/12/2026. Même contenu dans `clients/dosa-story/HANDOFF.md` et `clients/lehel-vendeglo/HANDOFF.md`. Mettre les deux à jour ensemble.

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
