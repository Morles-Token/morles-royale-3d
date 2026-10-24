// Optional .glb/.gltf models. The game is fully playable with the procedural
// primitives; any URL set in MODEL_URLS swaps the matching primitive for the
// model once it loads (scaled to the primitive's footprint). Drop files in
// public/models/ and point the entry at them, e.g. jeep: '/models/jeep.glb'.
import * as THREE from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

export const MODEL_URLS: Partial<Record<'jeep' | 'tree' | 'rock', string>> = {}

const cache = new Map<string, Promise<GLTF>>()

export async function loadGltf(url: string) {
  let p = cache.get(url)
  if (!p) {
    p = import('three/examples/jsm/loaders/GLTFLoader.js').then(
      ({ GLTFLoader }) => new GLTFLoader().loadAsync(url),
    )
    cache.set(url, p)
  }
  return p
}

/**
 * Replaces the visible meshes in `group` with a clone of the model at `url`,
 * scaled to fit the group's current bounding box. Children listed in `keep`
 * (wheels, seats, other gameplay anchors) stay. Fails silently back to the
 * primitive if the file is missing.
 */
export async function swapWithModel(
  group: THREE.Object3D,
  url: string,
  keep: THREE.Object3D[] = [],
) {
  try {
    const gltf = await loadGltf(url)
    const before = new THREE.Box3().setFromObject(group)
    const size = before.getSize(new THREE.Vector3())
    const model = gltf.scene.clone(true)
    const mBox = new THREE.Box3().setFromObject(model)
    const mSize = mBox.getSize(new THREE.Vector3())
    const k = Math.min(size.x / mSize.x, size.y / mSize.y, size.z / mSize.z)
    model.scale.setScalar(k)
    model.position.y = -mBox.min.y * k
    model.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true
    })
    for (const child of [...group.children])
      if (!keep.includes(child)) group.remove(child)
    group.add(model)
  } catch (err) {
    console.warn(`No se pudo cargar el modelo ${url}`, err)
  }
}
