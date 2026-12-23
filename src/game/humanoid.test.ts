import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { CHARACTERS } from './fixtures'
import { Humanoid } from './humanoid'

describe('humanoid death pose', () => {
  it('stops advancing the avatar animation mixer while falling', () => {
    const humanoid = new Humanoid(CHARACTERS[0], 0x333333, undefined, false)
    const mixerUpdate = vi.fn()
    const scene = new THREE.Group()
    const mixer = { update: mixerUpdate } as unknown as THREE.AnimationMixer

    ;(
      humanoid as unknown as {
        avatar: {
          scene: THREE.Group
          mixer: THREE.AnimationMixer
          actions: Record<string, never>
          current: null
          baseScale: number
          deathT: number
        }
      }
    ).avatar = {
      scene,
      mixer,
      actions: {},
      current: null,
      baseScale: 1,
      deathT: 0,
    }

    humanoid.die()
    humanoid.update(0.1, 0)

    expect(mixerUpdate).not.toHaveBeenCalled()
    expect(scene.rotation.x).toBeLessThan(0)
  })
})

describe('weapon cosmetic finishes', () => {
  it('changes the gun material palette without changing its weapon profile', () => {
    const humanoid = new Humanoid(CHARACTERS[0], 0x333333, undefined, false)
    humanoid.setGunProfile('sniper')
    humanoid.setWeaponSkin('hysteria')

    const [body, , accent] = humanoid.gun.children as THREE.Mesh[]
    expect((body.material as THREE.MeshStandardMaterial).color.getHex()).toBe(0x321442)
    expect((accent.material as THREE.MeshStandardMaterial).color.getHex()).toBe(0xff39d4)
    expect(humanoid.gun.children.length).toBeGreaterThanOrEqual(4)
  })
})
