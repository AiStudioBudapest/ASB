import { PIZZA_RADIUS } from './pizzaGeometry'
import { smoothstep } from './noise'

// Position, taille et inclinaison de la pizza pour chaque chapitre, selon la forme de
// l'écran. Les valeurs sont en unités du monde 3D, calculées à partir de la zone visible
// au plan z = 0 (W × H) pour que la composition tienne sur n'importe quel écran.

export const CAMERA = { fov: 30, z: 7.8, y: 0.3 }

export type Pose = { x: number; y: number; s: number; tilt: number }
export type Layout = { ch1: Pose; ch2: Pose; ch3: Pose; W: number; H: number; landscape: number; peelYaw: number }

const D = 2 * PIZZA_RADIUS
// Hauteur totale de la vue éclatée (de la pâte au sel, disques inclinés compris).
const STACK_H = 4.3

const mixN = (a: number, b: number, t: number) => a + (b - a) * t
export const mixPose = (a: Pose, b: Pose, t: number, out: Pose): Pose => {
  out.x = mixN(a.x, b.x, t)
  out.y = mixN(a.y, b.y, t)
  out.s = mixN(a.s, b.s, t)
  out.tilt = mixN(a.tilt, b.tilt, t)
  return out
}

/** Bande libre au-dessus du texte du chapitre I sur téléphone (en pixels, mesurée dans la page). */
export type HeroBand = { top: number; bottom: number }

export function computeLayout(aspect: number, heightPx: number, band?: HeroBand): Layout {
  const H = 2 * CAMERA.z * Math.tan((CAMERA.fov * Math.PI) / 360)
  const W = H * aspect
  const wpp = H / Math.max(1, heightPx) // unités du monde par pixel (au plan z = 0)
  // 0 = écran en hauteur (téléphone), 1 = écran en largeur (ordinateur).
  const landscape = smoothstep(0.85, 1.25, aspect)
  // Téléphone tenu en largeur (peu de hauteur) : la légende passe à gauche, la pizza à droite.
  const short = aspect > 1.25 && heightPx < 520

  const L1: Pose = { x: W * 0.2, y: -0.1, s: Math.min(0.95, (W * 0.42) / D, (H * 0.78) / D), tilt: 0.62 }
  const L2: Pose = short
    ? { x: W * 0.2, y: -0.05, s: Math.min(0.7, (H * 0.74) / STACK_H, (W * 0.4) / D), tilt: 0.3 }
    : { x: 0, y: 0.12, s: Math.min(0.8, (H * 0.8) / STACK_H, (W * 0.5) / D), tilt: 0.3 }
  const L3: Pose = short
    ? { x: W * 0.2, y: -H * 0.14, s: Math.min(0.82, (W * 0.32) / D, (H * 0.56) / D), tilt: 0.8 }
    : { x: W * 0.1, y: -H * 0.2, s: Math.min(0.82, (W * 0.36) / D, (H * 0.52) / D), tilt: 0.8 }

  // Téléphone : la pizza du chapitre I occupe exactement la bande libre au-dessus du texte.
  const P1: Pose = { x: 0, y: H * 0.19, s: Math.min(0.62, (W * 0.86) / D, (H * 0.4) / D), tilt: 0.6 }
  if (band && band.bottom - band.top > 80) {
    P1.y = (heightPx / 2 - (band.top + band.bottom) / 2) * wpp
    P1.s = Math.min(0.62, (W * 0.86) / D, ((band.bottom - band.top) * wpp) / (0.72 * D))
  }
  const P2: Pose = { x: 0, y: H * 0.15, s: Math.min(0.5, (W * 0.76) / D, (H * 0.44) / STACK_H), tilt: 0.3 }
  const P3: Pose = { x: 0, y: -H * 0.03, s: Math.min(0.64, (W * 0.88) / D, (H * 0.36) / D), tilt: 0.8 }

  return {
    ch1: mixPose(P1, L1, landscape, { x: 0, y: 0, s: 0, tilt: 0 }),
    ch2: mixPose(P2, L2, landscape, { x: 0, y: 0, s: 0, tilt: 0 }),
    ch3: mixPose(P3, L3, landscape, { x: 0, y: 0, s: 0, tilt: 0 }),
    W,
    H,
    landscape,
    // Orientation de la pelle : sur ordinateur le manche part en bas à gauche ; en hauteur
    // (téléphone), il sort par le bord droit pour ne pas passer derrière le texte.
    peelYaw: mixN(1.25, -0.45, landscape),
  }
}
