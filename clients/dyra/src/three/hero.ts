// Accueil 3D de DYRA : le grand mot « DYRA » (comme « lumiel » sur la référence) est DANS la
// scène, derrière une coupe de Rose Elixir : le verre le réfracte vraiment. Autour flottent
// framboises, cubes de mangue et pétales de rose (les ingrédients de la boisson).
// Au scroll : la coupe tourne et monte, les ingrédients s'écartent, le mot glisse plus lentement.
import * as THREE from 'three'
import {
  DRINKS, buildDrink, studioEnvironment, raspberryGeometry, raspberryMaterial,
  mangoGeometry, mangoMaterial, petalGeometry, petalMaterial, type Quality,
} from './kit'

interface Opts {
  finePointer: boolean
  /** L'intro (mot qui monte, verre qui descend) démarre quand cette promesse est tenue. */
  start?: Promise<void>
  /** Appelé après la première image affichée. */
  onFirstFrame?: () => void
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

async function wordTexture() {
  const font = '"Cormorant Garamond Variable", "Cormorant Garamond", Georgia, serif'
  try { await document.fonts.load(`600 400px ${font}`) } catch { /* police système */ }
  const c = document.createElement('canvas')
  c.width = 2048
  c.height = 720
  const g = c.getContext('2d')!
  g.font = `600 600px ${font}`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  // Espacement des lettres comme le logo DYRA.
  ;(g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '40px'
  const grd = g.createLinearGradient(0, 120, 0, 660)
  grd.addColorStop(0, '#8e2453')
  grd.addColorStop(0.5, '#c25a85')
  grd.addColorStop(1, '#f2c4d1')
  g.fillStyle = grd
  g.fillText('DYRA', 1044, 600)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function backdropMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uTime;
      void main(){
        vec2 p = vUv - vec2(0.5, 0.62);
        float d = length(p * vec2(1.0, 1.4));
        vec3 a = vec3(0.992, 0.945, 0.952);
        vec3 b = vec3(0.945, 0.82, 0.85);
        vec3 c = vec3(0.90, 0.72, 0.77);
        vec3 col = mix(a, b, smoothstep(0.0, 0.55, d));
        col = mix(col, c, smoothstep(0.5, 1.1, d));
        // halo très doux qui respire
        col += 0.025 * sin(uTime * 0.4) * (1.0 - smoothstep(0.0, 0.5, d));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    depthWrite: false,
  })
}

export async function initHero(canvas: HTMLCanvasElement, hero: HTMLElement, opts: Opts) {
  const small = innerWidth <= 760 || matchMedia('(pointer: coarse)').matches
  const q: Quality = small ? 'low' : 'high'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small || new URLSearchParams(location.search).has('capture'), alpha: false, powerPreference: 'high-performance' })
  let dprCap = small ? 1.5 : 1.75
  renderer.setPixelRatio(Math.min(dprCap, devicePixelRatio))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.transmissionResolutionScale = small ? 0.6 : 0.85

  const scene = new THREE.Scene()
  scene.environment = studioEnvironment(renderer)
  scene.environmentIntensity = 0.95
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60)

  const key = new THREE.DirectionalLight('#fff3f4', 1.6)
  key.position.set(-3, 5, 5)
  const rim = new THREE.DirectionalLight('#ffd0dc', 1.2)
  rim.position.set(4, 1, -3)
  scene.add(key, rim, new THREE.AmbientLight('#ffe8ee', 0.3))

  // Fond + mot
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMaterial())
  backdrop.position.z = -6
  scene.add(backdrop)
  const wordTex = await wordTexture()
  const word = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 720 / 2048),
    new THREE.MeshBasicMaterial({ map: wordTex, transparent: true, depthWrite: false, opacity: 0 }),
  )
  word.position.z = -2.2
  scene.add(word)

  // Coupe de Rose Elixir
  const drink = buildDrink(DRINKS['rose-elixir'], q, '#e7a3b6')
  const pivot = new THREE.Group()
  pivot.add(drink)
  scene.add(pivot)

  // Ingrédients flottants
  const garnish = new THREE.Group()
  scene.add(garnish)
  const rasG = raspberryGeometry(q), rasM = raspberryMaterial()
  const manG = mangoGeometry(), manM = mangoMaterial()
  const petG = petalGeometry(), petM = petalMaterial()
  type Bit = { m: THREE.Mesh; home: THREE.Vector3; spin: THREE.Vector3; ph: number; amp: number; s: number }
  const bits: Bit[] = []
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const spots: [THREE.BufferGeometry, THREE.Material, number, number][] = [
    [rasG, rasM, small ? 4 : 6, 1.25],
    [manG, manM, small ? 3 : 5, 1],
    [petG, petM, small ? 5 : 9, 1.0],
  ]
  let k = 0
  for (const [geo, mat, n, sc] of spots) {
    for (let i = 0; i < n; i++, k++) {
      const m = new THREE.Mesh(geo, mat)
      const a = (k / 20) * Math.PI * 2 + rnd() * 0.6
      const rx = 1.6 + rnd() * 1.5
      const home = new THREE.Vector3(Math.cos(a) * rx * 1.25, -0.6 + Math.sin(a) * 1.15 + rnd() * 0.4, -0.6 + rnd() * 1.6)
      m.position.copy(home)
      m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
      const s = sc * (0.75 + rnd() * 0.5)
      m.scale.setScalar(0.0001)
      garnish.add(m)
      bits.push({ m, home, spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.6), ph: rnd() * 6, amp: 0.06 + rnd() * 0.1, s })
    }
  }

  // Mise en page selon le format (paysage : mot large au centre ; portrait : mot en haut).
  let portrait = false
  function layout() {
    const w = hero.clientWidth, h = hero.clientHeight
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    portrait = w / h < 0.85
    cam.position.set(0, portrait ? 0.15 : 0.25, portrait ? 10.5 : 8.2)
    cam.lookAt(0, portrait ? 0.15 : 0, 0)
    cam.updateProjectionMatrix()
    const visH = (z: number) => 2 * Math.tan((cam.fov * Math.PI) / 360) * (cam.position.z - z)
    const visW = (z: number) => visH(z) * cam.aspect
    backdrop.scale.set(visW(-6) * 1.2, visH(-6) * 1.2, 1)
    const ww = portrait ? visW(word.position.z) * 0.98 : Math.min(visW(word.position.z) * 0.96, visH(word.position.z) * 1.75)
    word.scale.set(ww, ww, 1)
    if (!portrait) {
      word.userData.y = visH(word.position.z) * -0.02
      pivot.userData.base = 1.22
      pivot.userData.y = 0.225
      garnish.scale.setScalar(1)
      garnish.position.y = 0
    } else {
      // Téléphone : mot en haut, verre entre 30 % et 62 % de la hauteur, textes en dessous.
      const camY = cam.position.y
      const px0 = visH(0) / h
      word.userData.y = camY + (h / 2 - h * 0.205) * (visH(word.position.z) / h)
      const top = h * 0.3, bottom = h * 0.62
      const scale = ((bottom - top) * px0) / 2.09
      const centerY = camY + (h / 2 - (top + bottom) / 2) * px0
      pivot.userData.base = scale
      pivot.userData.y = centerY + 0.035 * scale
      garnish.scale.setScalar(0.55)
      garnish.position.y = centerY + 0.35
    }
  }
  layout()
  let lastW = innerWidth
  addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) > 2 || !small) { lastW = innerWidth; layout() } })

  // Souris (ordinateur seulement)
  const pointer = new THREE.Vector2()
  const look = new THREE.Vector2()
  if (opts.finePointer) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect()
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    })
    hero.addEventListener('pointerleave', () => pointer.set(0, 0))
  }

  // Boucle : seulement quand l'accueil est visible et l'onglet actif.
  let visible = true
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop() }, { threshold: 0 }).observe(hero)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop() })

  // Horloge maison (THREE.Clock est déprécié) : temps écoulé + écart entre deux images.
  let last = performance.now(), elapsed = 0, introOn = !opts.start
  opts.start?.then(() => { introOn = true })
  const tickClock = () => { const now = performance.now(); const d = (now - last) / 1000; last = now; if (introOn) elapsed += d; return d }
  let started = false
  let running = false
  let frames = 0, fpsT = 0, checked = false
  const mat = (word.material as THREE.MeshBasicMaterial)

  function frame() {
    const dt = Math.min(tickClock(), 0.05)
    const t = elapsed
    // progression du scroll dans l'accueil
    const r = hero.getBoundingClientRect()
    const p = clamp01(-r.top / Math.max(1, r.height))
    const intro = ease(t / 2.2)
    const introLate = ease((t - 0.5) / 2)

    look.lerp(pointer, 1 - Math.pow(0.001, dt))
    ;(backdrop.material as THREE.ShaderMaterial).uniforms.uTime.value = t

    // Mot : monte depuis le bas en apparaissant, puis glisse plus lentement que la page.
    mat.opacity = intro
    word.position.y = word.userData.y - (1 - intro) * 0.6 + p * 1.4
    word.position.x = -look.x * 0.12

    // Coupe : tombe doucement à l'ouverture, flotte, suit la souris, tourne au scroll.
    const base = pivot.userData.base as number
    pivot.scale.setScalar(base * (0.9 + 0.1 * introLate) * (1 - p * 0.15))
    pivot.position.y = (pivot.userData.y as number) + (1 - introLate) * 1.8 + Math.sin(t * 0.9) * 0.05 + p * 2.2
    pivot.position.x = look.x * 0.15
    pivot.rotation.y = 0.35 + t * 0.18 + p * 2.6 + look.x * 0.3
    pivot.rotation.x = 0.26 + look.y * 0.08 + p * 0.25
    pivot.rotation.z = Math.sin(t * 0.6) * 0.03 - (1 - introLate) * 0.25

    // Ingrédients : apparaissent en cascade, flottent, s'écartent au scroll.
    bits.forEach((b, i) => {
      const a = ease((t - 0.8 - i * 0.06) / 1.2)
      b.m.scale.setScalar(Math.max(0.0001, b.s * a))
      const spread = 1 + p * 1.4
      b.m.position.set(
        b.home.x * spread + look.x * 0.25 * (b.home.z + 1),
        b.home.y * spread + Math.sin(t * 0.8 + b.ph) * b.amp + p * 1.2,
        b.home.z,
      )
      b.m.rotation.x += b.spin.x * dt
      b.m.rotation.y += b.spin.y * dt
      b.m.rotation.z += b.spin.z * dt
    })

    cam.position.x = look.x * 0.18
    renderer.render(scene, cam)

    if (!started) { started = true; hero.classList.add('gl-on'); opts.onFirstFrame?.() }
    // Qualité adaptative : si la machine peine les 2 premières secondes, on baisse la résolution.
    if (!checked) {
      frames++; fpsT += dt
      if (fpsT > 2) {
        checked = true
        if (frames / fpsT < 40 && dprCap > 1) { dprCap = 1; renderer.setPixelRatio(1); renderer.transmissionResolutionScale = 0.5; layout() }
      }
    }
  }

  function loop() {
    if (running) return
    running = true
    last = performance.now()
    const tick = () => {
      if (!visible || document.hidden) { running = false; return }
      frame()
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  loop()

  // Capture (rendu des images de repli) : ?capture fige l'animation en fin d'intro.
  if (new URLSearchParams(location.search).has('capture')) {
    setTimeout(() => { (window as unknown as { __ready: boolean }).__ready = true }, 4200)
  }
}
