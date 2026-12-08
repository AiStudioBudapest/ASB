import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Éclairage d'ambiance « studio » : trois panneaux lumineux (clé chaude en haut à gauche,
// braise rasante à droite, plafond) rendus une seule fois dans une carte d'environnement
// préfiltrée (PMREM). Remplace drei <Environment frames={1}> + <Lightformer> : même rendu,
// mais sans embarquer les chargeurs HDR / EXR / gain map de drei, inutiles ici.

type Former = {
  form: 'rect' | 'circle'
  intensity: number
  color: string
  position: [number, number, number]
  scale: [number, number]
}

const FORMERS: Former[] = [
  { form: 'rect', intensity: 2.4, color: '#ffd2a1', position: [-4, 5, 3], scale: [5, 2.5] },
  { form: 'rect', intensity: 1.2, color: '#ff7a33', position: [4.5, 0.5, -3], scale: [3, 2] },
  { form: 'circle', intensity: 0.6, color: '#fff3e0', position: [0, 6, 0], scale: [3, 3] },
]

export function StudioEnv({ resolution, intensity }: { resolution: number; intensity: number }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)

  useEffect(() => {
    const room = new THREE.Scene()
    const disposables: { dispose: () => void }[] = []
    for (const f of FORMERS) {
      // Mêmes formes que drei Lightformer : plan 1 × 1 ou disque de diamètre 1, double face.
      const geo = f.form === 'circle' ? new THREE.CircleGeometry(0.5, 64) : new THREE.PlaneGeometry(1, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(f.color).multiplyScalar(f.intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(...f.position)
      mesh.scale.set(f.scale[0], f.scale[1], 1)
      mesh.lookAt(0, 0, 0)
      room.add(mesh)
      disposables.push(geo, mat)
    }
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(room, 0, 0.1, 100, { size: resolution })
    const prevEnv = scene.environment
    const prevIntensity = scene.environmentIntensity
    scene.environment = target.texture
    scene.environmentIntensity = intensity
    return () => {
      scene.environment = prevEnv
      scene.environmentIntensity = prevIntensity
      target.dispose()
      pmrem.dispose()
      disposables.forEach((d) => d.dispose())
    }
  }, [gl, scene, resolution, intensity])

  return null
}
