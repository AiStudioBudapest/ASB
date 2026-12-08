import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mulberry32 } from './noise'

// Braises qui montent du four : un seul nuage de points, animé entièrement dans le shader
// (aucun calcul par particule côté processeur).

const vertex = /* glsl */ `
  attribute vec4 aSeed; // x : phase, y : vitesse, z : taille, w : tourbillon
  uniform float uTime;
  uniform float uPx;
  varying float vLife;
  varying float vFlicker;
  void main() {
    float life = fract(uTime * aSeed.y + aSeed.x);
    vec3 p = position;
    p.y += life * 3.4;
    p.x += sin(life * 6.2831 * aSeed.w + aSeed.x * 31.0) * 0.22 * life;
    p.z += cos(life * 5.0 + aSeed.x * 17.0) * 0.14 * life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSeed.z * uPx / -mv.z;
    vLife = life;
    vFlicker = 0.62 + 0.38 * sin(uTime * (6.0 + aSeed.w * 9.0) + aSeed.x * 40.0);
  }
`

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying float vLife;
  varying float vFlicker;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.0, length(c));
    a *= a;
    float fade = smoothstep(0.0, 0.1, vLife) * (1.0 - smoothstep(0.5, 1.0, vLife));
    vec3 hot = vec3(1.0, 0.84, 0.5);
    vec3 cool = vec3(0.92, 0.3, 0.07);
    vec3 col = mix(hot, cool, smoothstep(0.05, 0.75, vLife));
    gl_FragColor = vec4(col, a * fade * uOpacity * vFlicker);
  }
`

type Props = { count: number; opacity: { current: number }; reduced: boolean }

export function Embers({ count, opacity, reduced }: Props) {
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)

  const geometry = useMemo(() => {
    const rnd = mulberry32(404)
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() * 2 - 1) * 2.1
      pos[i * 3 + 1] = -1.7 + rnd() * 1.1
      pos[i * 3 + 2] = -1.8 + rnd() * 2.4
      seed[i * 4] = rnd()
      seed[i * 4 + 1] = 0.05 + rnd() * 0.09
      seed[i * 4 + 2] = 0.5 + Math.pow(rnd(), 2.5) * 1.6
      seed[i * 4 + 3] = rnd()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: { uTime: { value: 0 }, uPx: { value: 40 }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const pts = useRef<THREE.Points>(null)
  useFrame((_, dt) => {
    const u = material.uniforms
    if (!reduced) u.uTime.value += Math.min(dt, 0.05)
    u.uPx.value = 46 * dpr * (size.height / 900)
    u.uOpacity.value = opacity.current
    if (pts.current) pts.current.visible = opacity.current > 0.004
  })

  return <points ref={pts} geometry={geometry} material={material} frustumCulled={false} />
}
