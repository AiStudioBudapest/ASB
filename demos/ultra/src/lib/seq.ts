// État partagé de la séquence d'ouverture (3 chapitres). Les ScrollTrigger du DOM écrivent
// ces valeurs (0 → 1), la scène 3D les lit à chaque image : aucun rendu React pendant le
// défilement.
export const seq = {
  intro: 0,     // allumage du four à la fin du chargement
  toCenter: 0,  // la pizza quitte la droite du chapitre I pour le centre du chapitre II
  explode: 0,   // séparation des 7 couches en spirale verticale
  labels: 0,    // apparition des étiquettes (traits puis textes, en cascade)
  labelsOut: 0, // disparition des étiquettes à l'arrivée du chapitre III
  vortex: 0,    // tourbillon : les couches reviennent en spirale sur la pâte
  land: 0,      // la pizza se pose sur la pelle
  exit: 0,      // la scène remonte avec la fin du chapitre III
  pointerX: 0,  // souris, -1 → 1 (parallaxe légère, souris uniquement)
  pointerY: 0,
}

export type SeqKey = keyof typeof seq

// Étiquettes : la scène 3D écrit ici la position écran de chaque ingrédient.
export type LabelAnchor = { x: number; y: number; side: -1 | 1; visible: boolean }
export const labelAnchors: LabelAnchor[] = Array.from({ length: 7 }, () => ({ x: 0, y: 0, side: 1, visible: false }))

// Petits événements entre le DOM et la scène 3D.
export const EVT_GL_CHUNK = 'fn:gl-chunk' // le code 3D est téléchargé
export const EVT_GL_READY = 'fn:gl-ready' // les premières images 3D sont dessinées
export const EVT_INTRO = 'fn:intro'       // fin du chargement : lancer l'entrée

// Colonnes des étiquettes (en pixels) et écouteur appelé par la scène 3D après chaque image,
// pour que les étiquettes HTML suivent la pizza sans boucle d'animation séparée.
export const labelFrame = { cx: 0, colL: 0, colR: 0, labels: 0, out: 0, ready: false }
export const anchorBus: { listener: null | (() => void) } = { listener: null }

// Chapitre « La pasta » : défilement horizontal épinglé de 4 pâtes. Écrit par les
// ScrollTrigger de la section, lu par la scène 3D (même toile que la pizza).
export const PASTA_COUNT = 4
export const pastaSeq = {
  p: 0,      // avancement horizontal 0 → 1 (pâte 1 → pâte 4)
  enter: 0,  // la section monte dans l'écran (0 → 1)
  leave: 0,  // la section quitte l'écran par le haut (0 → 1)
  light: 0,  // part de la lumière des pâtes (écrit par la scène), la pizza s'éteint d'autant
}
