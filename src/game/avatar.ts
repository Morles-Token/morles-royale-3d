// Loads the Kenney low-poly character, its animation clips and the skin
// textures once, then caches them. The pack ships FBX (not GLB), so we use
// FBXLoader. Returns null on failure so the game falls back to the procedural
// humanoid.
import * as THREE from 'three'

export type AvatarAsset = {
  scene: THREE.Group
  clips: {
    idle?: THREE.AnimationClip
    run?: THREE.AnimationClip
    jump?: THREE.AnimationClip
  }
  skins: THREE.Texture[]
}

let promise: Promise<AvatarAsset | null> | null = null

async function loadFbx(url: string) {
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  return new FBXLoader().loadAsync(url) as Promise<
    THREE.Group & { animations?: THREE.AnimationClip[] }
  >
}

/** The clips come with names like "Root|Idle" / "Root|Run", so pick by name. */
function pickClip(
  group: THREE.Group & { animations?: THREE.AnimationClip[] },
  keyword: string,
) {
  return (group.animations ?? []).find((c) =>
    c.name.toLowerCase().includes(keyword),
  )
}

function loadSkin(url: string) {
  return new Promise<THREE.Texture | null>((resolve) => {
    new THREE.TextureLoader().load(
      url,
      (t) => {
        // This pack ships as FBX (Blender UVs), so three's default vertical
        // flip (flipY = true) is the correct orientation. flipY = false is
        // only needed for Kenney's glTF/GLB exports, not for FBX.
        t.flipY = true
        t.colorSpace = THREE.SRGBColorSpace
        resolve(t)
      },
      undefined,
      () => resolve(null),
    )
  })
}

/** Loads the hero model, the Idle/Run/Jump clips and the skin textures. */
export function loadAvatar(): Promise<AvatarAsset | null> {
  if (!promise) {
    promise = (async () => {
      try {
        const [model, idle, run, jump] = await Promise.all([
          loadFbx('/models/hero.fbx'),
          loadFbx('/models/animations/idle.fbx'),
          loadFbx('/models/animations/run.fbx'),
          loadFbx('/models/animations/jump.fbx'),
        ])
        const clips = {
          idle: pickClip(idle, 'idle'),
          run: pickClip(run, 'run'),
          jump: pickClip(jump, 'jump'),
        }
        console.info(
          '[avatar] clips:',
          Object.entries(clips)
            .map(([k, c]) => k + '=' + (c ? c.name : 'NONE'))
            .join(', '),
        )
        const skins = (
          await Promise.all(
            ['criminalMaleA', 'cyborgFemaleA', 'skaterFemaleA', 'skaterMaleA'].map(
              (name) => loadSkin('/models/skins/' + name + '.png'),
            ),
          )
        ).filter((t): t is THREE.Texture => t !== null)
        console.info('[avatar] skins cargadas:', skins.length)
        return { scene: model, clips, skins }
      } catch (err) {
        console.warn(
          'Avatar de Kenney no disponible; se usa el modelo procedural.',
          err,
        )
        return null
      }
    })()
  }
  return promise
}
