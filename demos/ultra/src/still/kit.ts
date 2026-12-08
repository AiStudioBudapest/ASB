import * as THREE from 'three'

// Outils communs aux scènes du « studio » (images rendues en code) : couleurs, canevas,
// textures, et la description d'une prise de vue (StillSpec).

export type StillSpec = {
  camera: { fov: number; pos: [number, number, number]; target: [number, number, number]; aperture: number }
  lights: { light: THREE.Light; jitter: number }[]
  background: string
  exposure?: number
  envIntensity?: number
  vignette?: number
  grain?: number
  onFrame?: (i: number, n: number) => void
  /** Environnement propre à la scène (reflets), à la place de la pièce par défaut. Les
   *  matériaux dont userData.envBoost est défini le reçoivent avec cette intensité. */
  env?: THREE.Scene
}

export type RGB = [number, number, number]
export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export const lerp3 = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export function tex(c: HTMLCanvasElement, color: boolean, repeat = false) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
