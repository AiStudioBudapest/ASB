# Design system — Anthony Saez

Idée : une exposition photo. La photo est le seul décor ; l'interface reste discrète. Jetons dans `tailwind.config.ts` et `app/globals.css`.

## Couleurs
| Jeton | Valeur | Usage |
|---|---|---|
| ink | #131211 | fond général (hall, pages de texte) |
| ivory | #EFECE6 | texte sur fonds sombres |
| mute | #ACA69D | texte secondaire sur sombre (≥ 7:1) |
| plaster | #E8E6E1 | salle Home Staging |
| graphite | #1B1A18 / #55514A | texte / secondaire sur plâtre |
| umber | #231E1B | salle Portraits |
| dusk | #0E1820 | salle Paysages |
| night | #000000 | salle Art of Nude |
| light | #D9A25F | lumière dorée : focus, élément actif, rares repères |

Une salle = une classe `room-*` qui redéfinit `--wall`, `--fg`, `--fg-mute`, `--rule`.

## Typographie
- **Bodoni Moda** (variable, axe optique ; OFL, `app/fonts/`) : nom, titres, citations. Ses pleins et déliés = lumière et ombre.
- **Inter** (variable) : texte, navigation, formulaires.
- Échelle : `.d-xl` 3,4→11 rem · `.d-lg` 2,6→6 rem · `.d-md` 2→3,6 rem · `.d-sm` 1,4→2 rem · texte 1 rem / 1,65.
- Capitales espacées (`.label`) seulement pour les informations secondaires (cartels, navigation).

## Grille et formes
- 12 colonnes, marges `clamp(20px, 4vw, 64px)`, gouttière 12→24 px.
- Aucun arrondi, aucune ombre, aucune carte. La séparation se fait par l'espace et un filet de 1 px.
- Les photos gardent leurs proportions ; recadrage seulement pour les ouvertures plein écran.

## Mouvement
- **Entrée (une fois par session)** : « la mise au point ». Un cadre de visée (quatre angles fins) se resserre sur le nom « Anthony Saez » pendant que le nom, flou, cherche sa netteté ; au verrouillage les angles passent à la lumière dorée et le nom devient net, puis le cadre s'ouvre vers les bords de l'écran et révèle l'accueil. Le verrouillage est réel : il attend la police et la première photo (1,7 s au minimum, 5,2 s au maximum ; réseau lent = l'objectif cherche plus longtemps). Un clic ou une touche la passe. Jamais avec « réduire les animations », jamais sans JavaScript. Code : `components/Entrance.tsx`, script de `<head>` dans `RootShell.tsx`, bloc « entrée » de `globals.css`. Pour la revoir : ajouter `?intro` à l'adresse.
- Accueil : mise au point (1,8 s, une fois, lancée à l'ouverture du cadre), puis fondu enchaîné lent entre trois photos.
- Galeries : les photos « se développent » à l'entrée dans l'écran (opacité, 900 ms).
- Changement de page : fondu court.
- `prefers-reduced-motion` : aucun mouvement.

## Composants
`Header`, `Footer`, `Hero`, `Photo` (AVIF/WebP, plusieurs largeurs), `Hang` (accrochage + visionneuse plein écran, `components/Lightbox.tsx`), `Rooms` et `Films` (`components/ui.tsx`), `Pair` (avant/après, `lib/pages.tsx`), `ContactForm`.
