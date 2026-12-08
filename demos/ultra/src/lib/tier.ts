// Niveau de rendu choisi une fois au chargement.
//  full   : ordinateur avec vraie carte graphique → scène 3D complète (ombres, braises, DPR élevé)
//  lite   : téléphone, tablette, petit processeur → même scène, allégée
//  static : pas de WebGL ou rendu logiciel (« Microsoft Basic Render Driver », SwiftShader,
//           llvmpipe : la machine de l'associé est dans ce cas) → pas de canvas 3D.
// Forçage pour les tests : ?tier=full | lite | static

export type Tier = 'full' | 'lite' | 'static'

export function detectTier(): Tier {
  const forced = new URLSearchParams(window.location.search).get('tier')
  if (forced === 'full' || forced === 'lite' || forced === 'static') return forced

  let renderer = ''
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return 'static'
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    if (info) renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    return 'static'
  }
  if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(renderer)) return 'static'

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return 'static'

  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.screen.width, window.screen.height) < 820
  const cores = nav.hardwareConcurrency || 4
  const memory = nav.deviceMemory || 8
  if (coarse || small || cores <= 4 || memory <= 4) return 'lite'
  return 'full'
}

// Outil interne : ?capture rend la toile lisible (preserveDrawingBuffer), à la résolution de
// l'écran, sans braises, pour fabriquer les images du niveau static (scripts/render-stills.mjs).
export const captureMode = () => new URLSearchParams(window.location.search).has('capture')

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const finePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches
