# Analyse de la référence Motionsites.ai

## Source

- **Vidéo** : « Nouilles enroulées » (*noodle-twirl*), catégorie Restaurant.
  URL : https://www.motionsites.ai/design/noodle-twirl
- **Ce qui est visible publiquement** : un aperçu vidéo de **7 s en boucle** (1440 × 810),
  enregistrement d'écran d'un site fictif « BAAN street kitchen » (cuisine thaïe), avec un
  défilement accéléré. Le site complet et le prompt sont réservés aux abonnés : **rien n'a
  été contourné**, l'analyse porte uniquement sur cet aperçu.
- **Méthode** (8/12/2026) : ouverture dans Chrome (Browser 3), vidéo mise en pause puis
  déplacée image par image par script (`currentTime`), 27 captures entre 0 et 6,95 s
  (pas de 0,5 s, puis 0,15 à 0,25 s autour des transitions).
- **Captures** : dossier privé du projet `/mnt/project-files/ultra-demo/reference/`
  (`frames/t00.00.png` … et `storyboard-reference.png`). Elles ne sont **pas** dans le dépôt
  (le dépôt GitHub est public et la vidéo appartient à Motionsites).

Notation : **[O]** = observé sur les captures, **[H]** = hypothèse (non vérifiable).

## Chronologie (aperçu de 7 s)

| Temps | Ce qui se passe |
|---|---|
| 0,00 | [O] Aplat orange brûlé plein écran, logo en filigrane : état d'intro. |
| 0,20 | [O] La barre de navigation et le rail vertical gauche (« 01 », filet, « Section 01 ») apparaissent en fondu. |
| 0,35 | [O] Le plat (nouilles soulevées par des baguettes, détouré) apparaît en fondu ; le surtitre « The toss » est visible ; la 1re ligne du titre commence à sortir de son masque. |
| 0,50–1,00 | [O] Les 3 lignes du titre montent l'une après l'autre (masque par ligne, décalage ~0,1–0,15 s). Sous-titre puis bouton pilule en fondu (bouton encore pâle à 0,70). |
| 1,00–2,25 | [O] Pause sur le hero complet ; points de section (3) à droite, pagination (trait + 2 points) en bas. |
| 2,25–3,00 | [O] Défilement : le chapitre orange monte comme un panneau, le chapitre crème arrive par-dessous **avec sa propre barre de navigation** (version foncée). Le plat reste **épinglé** et chevauche la frontière entre les deux chapitres. |
| 3,00–3,25 | [O] Le plat se déconstruit : les nouilles forment une **spirale verticale**, crevettes, citron vert, piment, cacahuètes, pousses de soja et œuf flottent autour. |
| 3,25–4,00 | [O] **Étiquettes annotées** : texte serif italique + filet souligné + trait oblique qui rejoint l'ingrédient. Le trait se dessine, le texte apparaît en fondu, en cascade (droite d'abord, de haut en bas, puis gauche). 7 ingrédients nommés. |
| 4,00–4,50 | [O] Le titre du chapitre et les étiquettes s'effacent ; la spirale commence à tourner. |
| 4,50–5,00 | [O] **Tourbillon** : les ingrédients sont aspirés dans une tornade de nouilles « liquide » (éclaboussures de sauce). |
| 5,00–5,35 | [O] Chapitre 3 : petit titre (« 03 / The masterpiece ») + grand titre en Didone. Une assiette monte du bas ; la tornade se **verse** dans l'assiette. |
| 5,50 | [O] Plat final dressé, centré. |
| 5,75–6,00 | [O] Bouton pilule « réserver une table » en fondu sous l'assiette. |
| 6,00–7,00 | [O] Pause sur la composition finale, puis la boucle recommence. |

Remarque : entre 0,50 et 0,70 s le titre s'affiche dans une police sans empattement, puis en
Didone à 1,00 s. [H] C'est très probablement un chargement de police tardif (FOUT) capturé
par l'enregistrement, pas un effet voulu : **à ne pas reproduire**.

## Les effets à reproduire

| Code | Effet | Détails observés |
|---|---|---|
| E1 | Entrée orchestrée | Aplat de couleur → nav et rail en fondu → objet en fondu → titre ligne par ligne → sous-titre → bouton. Un seul moment chorégraphié, ~1 s. |
| E2 | Titre masqué ligne par ligne | Chaque ligne glisse de bas en haut dans une fenêtre qui la coupe, avec un décalage entre lignes. |
| E3 | Objet héros épinglé | Le plat reste fixe à l'écran pendant que les chapitres défilent dessous ; il passe par-dessus la frontière de deux chapitres. |
| E4 | Chapitres en panneaux | Chaque chapitre est un écran plein avec sa couleur de fond et sa propre barre de nav (thème clair ou foncé). Le changement de chapitre change toute l'ambiance. |
| E5 | Déconstruction | Le plat se sépare en ingrédients flottants organisés en spirale verticale (« ballet des ingrédients »). |
| E6 | Étiquettes annotées | Serif italique, filet, trait oblique vers l'ingrédient ; le trait se dessine, puis le texte ; cascade ~0,1 s. |
| E7 | Recomposition | Les ingrédients tourbillonnent, descendent et se posent dans l'assiette ; titre du chapitre 3 en fondu ; bouton de réservation à la fin. |
| E8 | Micro-interface | Rail vertical numéroté, points de section, pagination, boutons pilule (plein / contour), bouton carré d'accent. |

## Palette et typographie observées (approximatives)

- Orange brûlé `#B2420C` (fond du chapitre 1), crème `#FFF7E0` (chapitres 2 et 3), brun-noir
  pour le texte sur crème, sarcelle `#096155` (bouton carré de recherche). Couleurs mesurées
  sur les captures d'une vidéo compressée.
- Titres : Didone à fort contraste (famille Bodoni). Interface : sans géométrique type Futura
  en capitales espacées. Étiquettes : serif italique.

## Hypothèses techniques [H]

- La déconstruction et la tornade ressemblent à une **séquence vidéo pré-rendue** (les nouilles
  « fondent » comme un liquide : rendu typique d'une vidéo générée par IA), lue en fonction du
  défilement (images sur un canvas ou vidéo « scrubée »), dans un bloc épinglé.
- Titres : découpage en lignes (type GSAP SplitText) + masques. Traits : SVG
  `stroke-dashoffset`. Défilement lissé : probablement Lenis ou équivalent.

## Plan de reproduction pour Forno Nero

On reproduit la **mécanique** (chorégraphie, rythme, composition, interactions), pas les
visuels, les textes ni la marque de la référence. Différence majeure, voulue pour l'offre
Ultra : chez nous, E5 et E7 sont une **vraie scène 3D en temps réel** (réversible au scroll,
réactive à la souris), pas une vidéo.

| Réf. | Forno Nero | Technique |
|---|---|---|
| E1 | Préchargement réel (progression des ressources), la braise s'allume, la pizza 3D apparaît dans la lumière, titre ligne par ligne. | Chargement réel (LoadingManager), GSAP timeline, SplitText. |
| E2 | Titres en Bodoni, révélés ligne par ligne. | SplitText (lignes + masque), une seule fois par titre. |
| E3 | La pizza 3D reste épinglée pendant les 3 chapitres. | Canvas R3F `position: fixed` derrière les chapitres, piloté par la progression du scroll. |
| E4 | I. Il fuoco (noir bitume, braises) → II. La tavola (papier, planche anatomique) → III. Il capolavoro (rouge cinabre). Nav qui passe du thème clair au thème foncé. | ScrollTrigger par chapitre, variables CSS de thème. |
| E5 | La Margherita se sépare en couches : pâte, sauce San Marzano, fior di latte, basilic, huile, parmesan, sel, en spirale verticale. | Groupes 3D interpolés entre « assemblé » et « éclaté », décalage par ingrédient. |
| E6 | Étiquettes en Bodoni italique reliées aux vraies positions 3D des ingrédients ; sur mobile : repères numérotés + légende. | Projection 3D → écran à chaque image, SVG `stroke-dashoffset`. |
| E7 | Les ingrédients tournent en spirale, redescendent et reforment la pizza, qui se pose sur une pelle à pizza ; titre III ; bouton « Asztalfoglalás ». | Trajectoires hélicoïdales dans la même timeline scrubée. |
| E8 | Rail des chapitres en chiffres romains, indicateur de progression, boutons et curseur personnalisés. | DOM + CSS. |

Solutions de repli : sans GPU (Basic Render Driver, SwiftShader, llvmpipe), avec « réduire les
animations » ou sans WebGL, la scène 3D est remplacée par des images **rendues depuis notre
propre scène 3D** (états clés), avec le même découpage en chapitres.
