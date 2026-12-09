// Studio : rend une boisson de la carte sur fond transparent (pour les cartes du menu).
// ?item=rose-elixir&yaw=0.4&bg=1  →  window.__ready = true quand l'image est prête.
import * as THREE from 'three'
import { DRINKS, buildDrink, studioEnvironment } from './three/kit'

const q = new URLSearchParams(location.search)
const item = q.get('item') || 'rose-elixir'
const spec = DRINKS[item]
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(Math.min(2, devicePixelRatio))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = 1.0
renderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.environment = studioEnvironment(renderer)
// bg=1 : fond rose du site ; bg=7c7c7c / dadada : deux gris pour le détourage par différence
// (scripts/pack-renders.py), qui donne une vraie transparence au verre.
const bg = q.get('bg')
if (bg) scene.background = new THREE.Color(bg === '1' ? '#f3dfe3' : `#${bg}`)
const cam = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 0.1, 50)
cam.position.set(0, 2.1, 7.6)
cam.lookAt(0, -0.05, 0)

const key = new THREE.DirectionalLight('#fff4f0', 1.4)
key.position.set(-3, 4, 4)
scene.add(key, new THREE.AmbientLight('#ffe9ef', 0.35))

const drink = buildDrink(spec, 'high')
drink.rotation.y = Number(q.get('yaw') || 0.35)
scene.add(drink)

// Ombre de contact douce sous le pied (dégradé radial, aucun calcul d'ombre).
const sc = document.createElement('canvas')
sc.width = sc.height = 128
const sg = sc.getContext('2d')!
const grd = sg.createRadialGradient(64, 64, 0, 64, 64, 64)
grd.addColorStop(0, 'rgba(90,20,40,0.38)')
grd.addColorStop(0.55, 'rgba(90,20,40,0.12)')
grd.addColorStop(1, 'rgba(90,20,40,0)')
sg.fillStyle = grd
sg.fillRect(0, 0, 128, 128)
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }))
shadow.rotation.x = -Math.PI / 2
shadow.position.y = drink.position.y + 0.002
scene.add(shadow)

renderer.render(scene, cam)
requestAnimationFrame(() => {
  renderer.render(scene, cam)
  ;(window as unknown as { __ready: boolean }).__ready = true
})
