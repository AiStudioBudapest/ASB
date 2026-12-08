# Direction artistique — Forno Nero (démo Ultra)

## La marque (fictive)

**Forno Nero** (« le four noir ») : pizzeria napolitaine et pâtes fraîches à Budapest.
Restaurant inventé pour la démo (aucun restaurant de ce nom trouvé à Budapest le 8/12/2026).

- **Idée centrale : le clair-obscur napolitain.** Caravage a peint à Naples (1606–1607 puis
  1609–1610) : une seule source de lumière dans l'obscurité. Chez Forno Nero, cette lumière
  est le feu du four. Toute la scène 3D est éclairée par une lumière chaude venant d'en haut à
  gauche, sans lumière de remplissage : les ombres restent profondes.
- **Le parcours de couleur suit l'histoire de la pizza** : l'obscurité du four (I) → le papier
  d'une planche d'anatomie qui détaille les ingrédients (II) → le rouge du chef-d'œuvre (III).
- **Motif de marque, utilisé avec parcimonie** : l'arche (la bouche du four, les arcades
  italiennes) comme masque de quelques images clés et de l'écran de chargement.
- **Ton** : chaleureux, précis, sans superlatifs. Noms des chapitres et des plats en italien,
  tout le reste en hongrois (anglais en option). Pas de faux avis, pas de fausses
  récompenses, pas de chiffres de fréquentation.
- **Données fictives** : adresse « Forno köz 1., 1061 Budapest » (rue inventée, quartier de
  l'Opéra), pas de numéro de téléphone (un numéro inventé peut appartenir à quelqu'un), mention
  discrète « Fiktív étterem — az AiStudioBudapest Ultra csomagjának bemutatója » en pied de page
  et dans la réservation, avec un lien vers l'agence.
- **Chef (fictive)** : Matilde Ferraro, née à Naples. Montrée par ses mains (pétrissage,
  farine), jamais par un visage inventé.

## Couleurs

| Nom | Hex | Rôle |
|---|---|---|
| Bitume | `#120D0A` | Fond principal : l'obscurité chaude du four (pigment des maîtres anciens, pas un noir neutre). |
| Fuliggine (suie) | `#1E1714` | Surfaces surélevées sur fond sombre (panneaux, champs de formulaire). |
| Biacca (blanc de plomb) | `#F2EADB` | Texte principal sur fond sombre (16:1 sur Bitume). |
| Carta (papier) | `#ECE2CF` | Fond du chapitre II et des passages « planche » (avec grain papier). |
| Inchiostro (encre) | `#2A1F1A` | Texte sur papier (12,5:1). |
| Cinabro (cinabre) | `#9E1C17` | Champ de couleur du chapitre III, boutons principaux (texte Biacca 6,7:1). |
| Brace (braise) | `#E58A3A` | Lumière seulement : braises, halos, petits repères (7,4:1 sur Bitume). |

Interdit : texte Cinabro sur Bitume (2,4:1). Le rouge sert en grands aplats (comme les drapés
rouges du Caravage), jamais en petite touche décorative.

## Typographie

- **Bodoni Moda** (variable, axe de taille optique 6–96, graisses 400–900, italique ; licence
  OFL, auto-hébergée). Un Didone dessiné d'après Giambattista Bodoni, typographe de Parme :
  titres, chiffres romains des chapitres, noms des plats, prix, étiquettes en italique.
- **Jost** (variable 100–900, OFL, auto-hébergée) : interface et texte courant. Sans
  géométrique proche de Futura, comme la référence.
- Échelle : texte 17 px / 1,6 ; petit 14 px ; titres de section `clamp(40px, 6vw, 88px)` ;
  titres des chapitres `clamp(56px, 10vw, 184px)`, Bodoni opsz 96, graisse 500, interligne
  0,92, approche −0,02 em. Lignes de texte ≤ 70 caractères.
- Règles : pas de petites capitales espacées au-dessus des titres ; les chapitres sont
  marqués par un grand chiffre romain en Bodoni + leur nom italien en italique ; pas de
  flèche « → » collée au texte des boutons ; pas de séparateurs « · » entre mots-clés.

## Mise en page

Grille de 12 colonnes, marges larges, texte aligné à gauche, compositions asymétriques.

```
I. IL FUOCO (Bitume, braises)
┌──────────────────────────────────────────────────────────────────┐
│ Forno Nero   Történet Étlap Élmény Galéria A séf  HU EN  [Foglalás]│
│ I                                                                  │
│ Il fuoco                                  ╭───────────────╮        │
│ Tűz, liszt,                               │  pizza 3D      │ lumière│
│ idő.                                      │  (épinglée)    │ ← haut │
│ texte court (2 lignes)                    ╰───────────────╯ gauche │
│ [Az étlaphoz]                                                       │
└──────────────────────────────────────────────────────────────────┘
II. LA TAVOLA (Carta : planche d'anatomie « Tav. II »)
┌──────────────────────────────────────────────────────────────────┐
│ II  Hét összetevő.          fig. 1 ──╮   (couches éclatées   ╭── fig. 5 │
│     Egyik sem mellékes.     fig. 2 ──╯    en spirale)        ╰── fig. 6 │
│                             fig. 3 ───                        ─── fig. 7 │
│                             fig. 4 ───                                   │
└──────────────────────────────────────────────────────────────────┘
III. IL CAPOLAVORO (Cinabro)
┌──────────────────────────────────────────────────────────────────┐
│                         III  Il capolavoro                         │
│                        A kemence már ég.                           │
│                   (la pizza se pose sur la pelle)                  │
│                         [Asztalt foglalok]                         │
└──────────────────────────────────────────────────────────────────┘
```

Sur mobile : un seul axe vertical ; la pizza au tiers supérieur, le texte dessous ; au
chapitre II, des repères numérotés sur les ingrédients et une légende sous l'objet (comme une
vraie planche : les numéros renvoient à la légende).

## Les cinq expériences (et rien d'autre de spectaculaire)

1. **Il rito** — chargement réel (pas un compteur minuté), la braise s'allume, la pizza 3D
   sort de l'ombre, titre ligne par ligne. Le seul moment d'animation non déclenché par le
   visiteur.
2. **La tavola anatomica** — la séquence de la référence en 3D temps réel : pizza épinglée,
   déconstruction en 7 ingrédients annotés, tourbillon et recomposition sur la pelle.
3. **Le forme della pasta** — défilement horizontal épinglé : 4 pâtes fraîches en 3D
   (tagliatelle, ravioli, orecchiette, rigatoni) qui tournent avec le scroll et suivent la
   souris, avec leur région d'origine.
4. **La carta viva** — un vrai menu : catégories, plats, prix, allergènes. Le visiteur coche
   ce qu'il évite (allergènes, viande) : les plats qui ne lui conviennent pas s'estompent en
   disant pourquoi, le nombre de plats possibles est annoncé. (Changement du 8/12 : l'idée
   d'une photo du plat qui suit le curseur est abandonnée, faute de photos et parce que l'effet
   est devenu banal ; le filtre rend un vrai service.)
5. **Il tavolo** — réservation en étapes (date sur calendrier, créneau, couverts,
   coordonnées, récapitulatif) qui dit honnêtement à la fin que c'est une démo et que rien n'a
   été envoyé.

Autour : curseur personnalisé discret (souris uniquement), défilement lissé (Lenis, souris
uniquement), galerie de natures mortes « baroques » rendues en 3D (mur glissé à l'inertie,
lumière chaude qui suit la souris), plan stylisé du quartier en SVG. L'adresse étant fictive,
pas de lien vers une carte en ligne (il mènerait nulle part) et aucune carte Google intégrée.

## Règles d'animation

- Courbe d'entrée « lievitazione » (la pâte qui lève) : `cubic-bezier(0.22, 1, 0.36, 1)`.
- Réactions de l'interface : 200–350 ms. Révélations : 0,9–1,2 s. Entrée du hero : ~2,4 s,
  une seule fois.
- Au scroll : uniquement la séquence 3D, les pâtes en défilement horizontal et l'ouverture
  des images de l'histoire. Pas de « fondu + glissement » générique sur chaque section.
- `prefers-reduced-motion` : pas de scroll lissé, pas de séquence scrubée ; états clés fixes.
- Curseur, inclinaisons et survols seulement avec une souris (`hover: hover` et
  `pointer: fine`).

## Ce que j'ai écarté (relecture contre les clichés)

- Fond crème partout + serif + accent terracotta : le fond de base est Bitume ; le papier
  n'existe qu'au chapitre II, justifié par la planche d'anatomie (grain, repères de gravure).
- Noir + petite touche de rouge vif : le rouge Cinabro est sombre et utilisé en grands aplats.
- Surtitres en capitales espacées, « · » entre mots, flèches dans les boutons, police mono
  pour les petites infos : remplacés par les chiffres romains en Bodoni et l'italique.
- Cartes arrondies identiques : le menu est une liste typographique, pas une grille de cartes.
