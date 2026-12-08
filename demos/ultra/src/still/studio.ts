import '@fontsource-variable/bodoni-moda'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mulberry32 } from '../three/noise'
import { SCENES, type StillSpec } from './scenes'

// « Studio photo » des images de l'histoire : chaque image est la moyenne de N rendus de la
// même scène 3D, avec la caméra déplacée sur une petite ouverture (profondeur de champ), les
// lumières déplacées dans un petit volume (ombres douces) et un décalage d'un sous-pixel
// (anticrénelage). Puis vignettage et grain, comme une photo. Outil de développement seulement.
// Usage : /still.html?scene=tempo&w=1000&h=1400&n=32

declare global {
  interface Window { __still?: { done: boolean; full?: string; small?: string; error?: string } }
}

const params = new URLSearchParams(location.search)
const name = params.get('scene') ?? 'tempo'
const W = Number(params.get('w') ?? 1000)
const H = Number(params.get('h') ?? 1400)
const N = Number(params.get('n') ?? 32)
const SMALL = Number(params.get('small') ?? 600)

window.__still = { done: false }

async function main() {
  const build = SCENES[name]
  if (!build) throw new Error(`scène inconnue : ${name}`)
  await document.fonts.load('500 200px "Bodoni Moda Variable"')

  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(W, H)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.autoClear = false
  document.body.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 60)

  const spec: StillSpec = build(scene)
  renderer.toneMappingExposure = spec.exposure ?? 1
  scene.environmentIntensity = spec.envIntensity ?? 0.15
  if (spec.env) scene.environment = pmrem.fromScene(spec.env, 0.02).texture
  // Verre, métal : reflets plus forts que l'éclairage d'ambiance de la scène.
  scene.traverse((o) => {
    const mats = (o as THREE.Mesh).material
    for (const m of Array.isArray(mats) ? mats : mats ? [mats] : []) {
      const boost = (m as THREE.MeshStandardMaterial).userData?.envBoost
      if (typeof boost === 'number') {
        const sm = m as THREE.MeshStandardMaterial
        sm.envMap = scene.environment
        sm.envMapIntensity = boost
        sm.needsUpdate = true
      }
    }
  })
  camera.fov = spec.camera.fov
  camera.updateProjectionMatrix()

  const basePos = new THREE.Vector3(...spec.camera.pos)
  const target = new THREE.Vector3(...spec.camera.target)
  const forward = target.clone().sub(basePos).normalize()
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()
  const up = new THREE.Vector3().crossVectors(right, forward).normalize()
  const lightBase = spec.lights.map((l) => l.light.position.clone())

  const opts = { type: THREE.HalfFloatType, depthBuffer: true }
  const rtFrame = new THREE.WebGLRenderTarget(W, H, opts)
  const rtAccum = new THREE.WebGLRenderTarget(W, H, opts)
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new THREE.PlaneGeometry(2, 2)
  const accumMat = new THREE.MeshBasicMaterial({
    map: rtFrame.texture, transparent: true, blending: THREE.AdditiveBlending,
    depthTest: false, depthWrite: false, toneMapped: false, opacity: 1 / N,
  })
  const accumScene = new THREE.Scene().add(new THREE.Mesh(quad, accumMat))
  const finalMat = new THREE.MeshBasicMaterial({ map: rtAccum.texture, depthTest: false, depthWrite: false })
  const finalScene = new THREE.Scene().add(new THREE.Mesh(quad, finalMat))

  const bg = new THREE.Color(spec.background)
  renderer.setRenderTarget(rtAccum)
  renderer.setClearColor(0x000000, 0)
  renderer.clear()

  const rnd = mulberry32(7)
  const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }
  const jitter = new THREE.Vector3()
  for (let i = 0; i < N; i++) {
    // Ouverture : spirale de Vogel sur un disque, mise au point gardée sur la cible.
    const rr = Math.sqrt((i + 0.5) / N) * spec.camera.aperture
    const th = i * 2.399963
    camera.position.copy(basePos).addScaledVector(right, Math.cos(th) * rr).addScaledVector(up, Math.sin(th) * rr)
    camera.lookAt(target)
    camera.setViewOffset(W, H, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, W, H)
    spec.lights.forEach((l, k) => {
      do jitter.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (jitter.lengthSq() > 1)
      l.light.position.copy(lightBase[k]).addScaledVector(jitter, l.jitter)
    })
    spec.onFrame?.(i, N)
    renderer.setRenderTarget(rtFrame)
    renderer.setClearColor(bg, 1)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(rtAccum)
    renderer.render(accumScene, ortho)
    if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0))
  }
  renderer.setRenderTarget(null)
  renderer.setClearColor(0x000000, 1)
  renderer.clear()
  renderer.render(finalScene, ortho)

  // Développement : vignettage, grain argentique, export WebP (grand et petit format).
  const out = document.createElement('canvas')
  out.width = W
  out.height = H
  const g = out.getContext('2d')!
  g.drawImage(renderer.domElement, 0, 0)
  const vig = g.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, `rgba(0,0,0,${spec.vignette ?? 0.55})`)
  g.fillStyle = vig
  g.fillRect(0, 0, W, H)
  const img = g.getImageData(0, 0, W, H)
  const grain = spec.grain ?? 7
  const gr = mulberry32(99)
  for (let k = 0; k < img.data.length; k += 4) {
    const n = (gr() + gr() + gr() - 1.5) * grain
    img.data[k] += n; img.data[k + 1] += n; img.data[k + 2] += n
  }
  g.putImageData(img, 0, 0)
  const small = document.createElement('canvas')
  small.width = SMALL
  small.height = Math.round((H * SMALL) / W)
  const sg = small.getContext('2d')!
  sg.imageSmoothingQuality = 'high'
  sg.drawImage(out, 0, 0, small.width, small.height)
  window.__still = { done: true, full: out.toDataURL('image/webp', 0.82), small: small.toDataURL('image/webp', 0.8) }
}

main().catch((e) => {
  console.error(e)
  window.__still = { done: true, error: String(e?.stack ?? e) }
})
