import * as THREE from 'three'

// Coupe la scène 3D le long d'une ligne horizontale de l'écran (le bord d'une section qui
// défile), comme si la toile fixe était découpée par le panneau. Le plan passe par la caméra
// et par cette ligne : il coïncide avec elle à toutes les profondeurs.
const right = new THREE.Vector3(1, 0, 0)
const p = new THREE.Vector3()
const dir = new THREE.Vector3()
const n = new THREE.Vector3()

/**
 * @param rowPx  ligne de l'écran, en pixels depuis le haut de la toile
 * @param keep   'above' garde ce qui est au-dessus de la ligne, 'below' ce qui est dessous
 */
export function setScreenRowClip(plane: THREE.Plane, camera: THREE.Camera, heightPx: number, rowPx: number, keep: 'above' | 'below') {
  const ndcY = 1 - (2 * rowPx) / Math.max(1, heightPx)
  p.set(0, ndcY, 0.5).unproject(camera)
  dir.copy(p).sub(camera.position).normalize()
  n.crossVectors(right, dir).normalize() // vers le haut de l'écran
  if (keep === 'below') n.negate()
  plane.setFromNormalAndCoplanarPoint(n, camera.position)
}
