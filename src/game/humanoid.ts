import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadAvatar } from './avatar'
import type { AvatarAsset } from './avatar'
import type { CharacterDef } from './fixtures'

export type AnimState = 'idle' | 'walk' | 'run' | 'drive' | 'dead' | 'sit' | 'prone'

// Blocky low-poly humanoid with pivoted limbs so animation is pure rotation.
export class Humanoid {
  root = new THREE.Group()
  body = new THREE.Group()
  private hips = new THREE.Group()
  private torso = new THREE.Group()
  private head = new THREE.Group()
  private armL = new THREE.Group()
  private armR = new THREE.Group()
  private foreR = new THREE.Group()
  private handR = new THREE.Group()
  private legL = new THREE.Group()
  private legR = new THREE.Group()
  private kneeL = new THREE.Group()
  private kneeR = new THREE.Group()
  gun = new THREE.Group()
  muzzle = new THREE.Object3D()
  private gunBody!: THREE.Mesh
  private gunTip!: THREE.Mesh
  private gunAccent!: THREE.MeshStandardMaterial
  private gunGrip!: THREE.MeshStandardMaterial
  private materials: THREE.MeshStandardMaterial[] = []
  private baseColors: THREE.Color[] = []

  state: AnimState = 'idle'
  aiming = false
  crouching = false
  private phase = 0
  private recoilT = 0
  private hitT = 0
  private hitDir = 1
  private deathT = 0
  private crouchT = 0
  private avatar: {
    scene: THREE.Group
    mixer: THREE.AnimationMixer
    actions: Partial<Record<'idle' | 'run' | 'jump', THREE.AnimationAction>>
    current: THREE.AnimationAction | null
    baseScale: number
    deathT: number
  } | null = null

  constructor(
    def: CharacterDef,
    gunColor = 0x333333,
    skinIndex?: number,
    useAvatar = true,
  ) {
    const mat = (c: number) => {
      const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })
      this.materials.push(m)
      this.baseColors.push(new THREE.Color(c))
      return m
    }
    const skin = mat(def.skin)
    const shirt = mat(def.shirt)
    const pants = mat(def.pants)
    const hair = mat(def.hair)
    const accent = mat(def.accent)
    const boots = mat(0x1a1a1a)
    const box = (w: number, h: number, d: number, m: THREE.Material, y = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      mesh.position.y = y
      mesh.castShadow = true
      return mesh
    }

    this.root.add(this.body)
    this.body.add(this.hips)
    this.hips.position.y = 0.95
    this.hips.add(box(0.5, 0.2, 0.28, pants))

    this.hips.add(this.torso)
    this.torso.position.y = 0.1
    this.torso.add(box(0.56, 0.62, 0.3, shirt, 0.31))
    this.torso.add(box(0.58, 0.08, 0.32, accent, 0.05)) // belt
    const vest = box(0.5, 0.35, 0.34, accent, 0.4)
    vest.scale.set(1, 1, 0.98)
    this.torso.add(vest)

    this.torso.add(this.head)
    this.head.position.y = 0.66
    this.head.add(box(0.1, 0.08, 0.1, skin, 0.02)) // neck
    this.head.add(box(0.32, 0.34, 0.32, skin, 0.22))
    this.head.add(box(0.34, 0.12, 0.34, hair, 0.4))
    this.head.add(box(0.34, 0.2, 0.08, hair, 0.3).translateZ(-0.14))
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x111111 })
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), eyeM)
    eyeL.position.set(-0.07, 0.25, 0.165)
    const eyeR = eyeL.clone()
    eyeR.position.x = 0.07
    this.head.add(eyeL, eyeR)

    const arm = (g: THREE.Group, x: number) => {
      g.position.set(x, 0.58, 0)
      g.add(box(0.16, 0.34, 0.16, shirt, -0.15))
      this.torso.add(g)
    }
    arm(this.armL, -0.36)
    arm(this.armR, 0.36)
    const foreL = new THREE.Group()
    foreL.position.y = -0.32
    foreL.add(box(0.14, 0.3, 0.14, skin, -0.14))
    this.armL.add(foreL)
    this.foreR.position.y = -0.32
    this.foreR.add(box(0.14, 0.3, 0.14, skin, -0.14))
    this.handR.position.set(0, -0.31, 0.02)
    this.handR.add(box(0.14, 0.12, 0.14, skin, -0.03))
    this.foreR.add(this.handR)
    this.armR.add(this.foreR)

    const leg = (g: THREE.Group, k: THREE.Group, x: number) => {
      g.position.set(x, -0.08, 0)
      g.add(box(0.2, 0.42, 0.2, pants, -0.2))
      k.position.y = -0.42
      k.add(box(0.18, 0.38, 0.18, pants, -0.18))
      k.add(box(0.2, 0.1, 0.3, boots, -0.4).translateZ(0.04))
      g.add(k)
      this.hips.add(g)
    }
    leg(this.legL, this.kneeL, -0.14)
    leg(this.legR, this.kneeR, 0.14)

    // Rifle held at chest height, attached to the torso so it follows aim.
    const gunM = new THREE.MeshStandardMaterial({
      color: gunColor,
      roughness: 0.4,
      metalness: 0.5,
    })
    this.gunAccent = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x2d124e,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.35,
    })
    this.gunGrip = new THREE.MeshStandardMaterial({
      color: 0x17151d,
      roughness: 0.82,
      metalness: 0.12,
    })
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.6), gunM)
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.13, 0.07), this.gunGrip)
    g2.position.set(0, -0.11, -0.12)
    const g3 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.26), this.gunAccent)
    g3.position.set(0, 0.02, 0.42)
    const sidePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.045, 0.2),
      this.gunAccent,
    )
    sidePlate.position.set(0.041, 0.01, 0.05)
    this.gunBody = g1
    this.gunTip = g3
    this.gun.add(g1, g2, g3, sidePlate)
    this.muzzle.position.set(0, 0.02, 0.58)
    this.gun.add(this.muzzle)
    this.handR.attach(this.gun)
    // Held slightly forward and to the right so it never clips the torso.
    this.gun.position.set(0.02, -0.02, 0.28)
    if (useAvatar) {
      // The old blocky stand-in must never be seen: keep it hidden while the
      // Kenney avatar loads and reveal it only if loading truly fails.
      this.body.visible = false
      loadAvatar()
        .then((asset) => {
          if (asset && !this.avatar) this.installAvatar(asset, skinIndex)
          else if (!asset && !this.avatar) this.body.visible = true
        })
        .catch(() => {
          if (!this.avatar) this.body.visible = true
        })
    }
  }

  setGunColor(c: number) {
    if (this.gunBody.material instanceof THREE.MeshStandardMaterial) {
      this.gunBody.material.color.setHex(c)
    }
  }

  /** Apply an original cosmetic finish while keeping the weapon's shape and stats. */
  setWeaponSkin(skinId: string) {
    const palette =
      skinId === 'hysteria'
        ? { body: 0x321442, accent: 0xff39d4, glow: 0x74135e, grip: 0x160d1b }
        : skinId === 'tropical-volt'
          ? { body: 0x123b3b, accent: 0x4dffd2, glow: 0x0b7564, grip: 0x10221e }
          : { body: 0x25202f, accent: 0xa78bfa, glow: 0x4c1d95, grip: 0x121019 }
    const body = this.gunBody.material as THREE.MeshStandardMaterial
    body.color.setHex(palette.body)
    this.gunAccent.color.setHex(palette.accent)
    this.gunAccent.emissive.setHex(palette.glow)
    this.gunGrip.color.setHex(palette.grip)
  }

  /** Reshape the rifle so it roughly matches the equipped weapon. */
  setGunProfile(weaponId: string) {
    const len =
      weaponId === 'sniper'
        ? 1.3
        : weaponId === 'shotgun'
          ? 1.15
          : weaponId === 'smg'
            ? 0.72
            : weaponId === 'pistol'
              ? 0.55
              : 0.9
    this.gunBody.scale.z = len
    this.gunTip.scale.z = len
    this.gunTip.position.z = 0.42 * len
    this.muzzle.position.z = 0.58 * len
  }

  recoil(strength = 1) {
    this.recoilT = Math.min(1, 0.6 + strength * 0.4)
  }

  hit(fromLeft: boolean) {
    this.hitT = 1
    this.hitDir = fromLeft ? 1 : -1
  }

  die() {
    this.state = 'dead'
    this.deathT = 0
  }

  /** Wounded/sitting pose used by the rescued hostage. */
  sit() {
    this.state = 'sit'
  }

  private installAvatar(asset: AvatarAsset, skinIndex?: number) {
    // Deep-clone so every character gets its own skeleton (SkeletonUtils
    // re-binds the SkinnedMesh to the cloned bones).
    const scene = cloneSkinned(asset.scene) as THREE.Group

    // Scale to the procedural character's height and ground the feet.
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const baseScale = size.y > 0 ? 1.8 / size.y : 1
    scene.scale.setScalar(baseScale)
    const box2 = new THREE.Box3().setFromObject(scene)
    scene.position.y -= box2.min.y

    // Per-instance materials + the Kenney skin atlas as the body texture.
    const skinTex =
      skinIndex !== undefined && asset.skins.length
        ? asset.skins[skinIndex % asset.skins.length]
        : undefined
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      if (Array.isArray(o.material)) {
        o.material = o.material.map((m) => m.clone())
      } else {
        o.material = o.material.clone()
      }
      if (!skinTex) return
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if ('map' in m) {
          m.map = skinTex
          m.color.set(0xffffff)
          m.needsUpdate = true
        }
      }
    })

    const mixer = new THREE.AnimationMixer(scene)
    const actions: Partial<
      Record<'idle' | 'run' | 'jump', THREE.AnimationAction>
    > = {}
    for (const key of ['idle', 'run', 'jump'] as const) {
      const clip = asset.clips[key]
      if (!clip) continue
      // Diagnose binding: count how many tracks find a bone in this scene.
      const bound = clip.tracks.filter((t) =>
        scene.getObjectByName(t.name.split('.')[0]),
      ).length
      console.info(
        '[avatar] clip ' + key + ': ' + bound + '/' + clip.tracks.length + ' tracks con hueso',
      )
      actions[key] = mixer.clipAction(clip)
    }

    this.root.remove(this.body)
    this.root.add(scene)

    // Hold the weapon in the right hand (fallback to a chest anchor).
    const hand = scene.getObjectByName('RightHand')
    if (hand) {
      hand.add(this.gun)
      // Kenney rig data (verified): hand +X = -Z (back), +Y = -X (out),
      // +Z = +Y (up). This basis puts the barrel (+Z) forward and the gun's
      // top (+Y) upward, with the grip roughly in the palm.
      const basis = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(-1, 0, 0),
      )
      this.gun.quaternion.setFromRotationMatrix(basis)
      // Put the grip (not the gun's centre) in the palm: the grip sits at
      // gun-local (0, -0.11, -0.12), which maps to hand-local (0.12, 0, -0.11).
      this.gun.position.set(-0.12, 0.04, 0.11)
    } else {
      scene.add(this.gun)
      this.gun.quaternion.identity()
      this.gun.position.set(0.25, 1.15, 0.4)
    }
    console.info(
      '[avatar] instalado:',
      'hand=' + (hand ? 'RightHand' : 'sin mano'),
    )

    this.avatar = {
      scene,
      mixer,
      actions,
      current: null,
      baseScale,
      deathT: 0,
    }
    // Start the idle clip immediately so the bind pose (T-pose) is never seen.
    const idle = actions.idle
    if (idle) {
      idle.reset()
      idle.setEffectiveWeight(1)
      idle.play()
      this.avatar.current = idle
      mixer.update(0)
    }
  }

  private updateAvatar(dt: number, speed: number) {
    const a = this.avatar!
    let target: THREE.AnimationAction | undefined
    let timeScale = 1

    if (this.state === 'dead') {
      a.deathT = Math.min(1, a.deathT + dt * 2.5)
      a.scene.rotation.x = -a.deathT * Math.PI * 0.5
      return
    }
    if (this.state === 'sit') {
      target = a.actions.idle
      a.scene.rotation.x = -1.1
      a.scene.position.y = -0.35
    } else if (this.state === 'drive') {
      target = a.actions.idle
      a.scene.rotation.x = 0
    } else if (this.state === 'prone') {
      // Lying face down: lean the whole figure forward without squashing it.
      target = a.actions.idle
      a.scene.rotation.x = 1.25
    } else if (this.state === 'run') {
      target = a.actions.run ?? a.actions.idle
      timeScale = 0.9 + speed * 0.3
      a.scene.rotation.x = 0
    } else if (this.state === 'walk') {
      target = a.actions.run ?? a.actions.idle
      timeScale = 0.4 + speed * 0.35
      a.scene.rotation.x = 0
    } else {
      target = a.actions.idle
      a.scene.rotation.x = 0
    }

    if (target) {
      if (a.current !== target) {
        target.reset().fadeIn(0.15).play()
        if (a.current) a.current.fadeOut(0.15)
        a.current = target
      } else if (!target.isRunning()) {
        target.play()
      }
      target.timeScale = timeScale
    }
    a.mixer.update(dt)

    // Crouch: shrink vertically so the head drops while feet stay grounded.
    const crouchTarget = this.crouching && this.state !== 'prone' ? 1 : 0
    this.crouchT = THREE.MathUtils.lerp(
      this.crouchT,
      crouchTarget,
      Math.min(1, dt * 14),
    )
    a.scene.scale.y = a.baseScale * (1 - 0.3 * this.crouchT)
    a.scene.scale.x = a.baseScale
    a.scene.scale.z = a.baseScale

    this.gun.rotation.x = -this.recoilT * 0.3
    this.recoilT = Math.max(0, this.recoilT - dt * 7)
  }

  update(dt: number, speed: number) {
    if (this.avatar) {
      this.updateAvatar(dt, speed)
      return
    }
    if (this.state === 'dead') {
      this.deathT = Math.min(1, this.deathT + dt * 2.5)
      this.body.rotation.x = -this.deathT * Math.PI * 0.5
      this.body.position.y = this.deathT * 0.15
      return
    }
    // Hidden in the seated poses (hostage / driving).
    this.gun.visible = this.state !== 'sit' && this.state !== 'drive'
    const running = this.state === 'run'
    const moving = this.state === 'walk' || running
    const rate = running ? 11 : 7
    if (moving) this.phase += dt * rate * Math.max(0.6, speed)
    const amp = running ? 0.95 : moving ? 0.55 : 0
    const s = Math.sin(this.phase)
    const lerp = (cur: number, target: number) =>
      cur + (target - cur) * Math.min(1, dt * 14)

    if (this.state === 'sit') {
      this.legL.rotation.x = lerp(this.legL.rotation.x, -1.35)
      this.legR.rotation.x = lerp(this.legR.rotation.x, -1.35)
      this.kneeL.rotation.x = lerp(this.kneeL.rotation.x, 1.0)
      this.kneeR.rotation.x = lerp(this.kneeR.rotation.x, 1.0)
      this.hips.position.y = lerp(this.hips.position.y, 0.42)
      this.torso.rotation.x = lerp(this.torso.rotation.x, -0.18)
      this.head.rotation.x = lerp(this.head.rotation.x, 0.1)
      this.armL.rotation.x = lerp(this.armL.rotation.x, -0.6)
      this.armR.rotation.x = lerp(this.armR.rotation.x, -0.6)
      this.recoilT = Math.max(0, this.recoilT - dt * 7)
      this.hitT = Math.max(0, this.hitT - dt * 4)
      return
    }

    const crouchTarget = this.crouching ? 1 : 0
    this.crouchT = lerp(this.crouchT, crouchTarget)
    const crouch = this.crouchT

    this.legL.rotation.x = lerp(this.legL.rotation.x, s * amp)
    this.legR.rotation.x = lerp(this.legR.rotation.x, -s * amp)
    this.kneeL.rotation.x = lerp(
      this.kneeL.rotation.x,
      Math.max(0, -s) * amp * 1.2 + crouch * 0.9,
    )
    this.kneeR.rotation.x = lerp(
      this.kneeR.rotation.x,
      Math.max(0, s) * amp * 1.2 + crouch * 0.9,
    )
    this.hips.position.y =
      0.95 -
      crouch * 0.34 +
      (moving ? Math.abs(Math.cos(this.phase)) * (running ? 0.08 : 0.04) : 0)
    this.torso.rotation.x = lerp(
      this.torso.rotation.x,
      (running && !this.aiming ? 0.22 : 0.05) + crouch * 0.22,
    )

    // Arms: two-hand rifle hold; running without aiming swings the gun low.
    const holdX = this.aiming || !running ? -1.35 : -0.6 + s * 0.2
    this.armR.rotation.x = lerp(
      this.armR.rotation.x,
      holdX - this.recoilT * 0.35,
    )
    this.armL.rotation.x = lerp(
      this.armL.rotation.x,
      holdX - 0.1 - this.recoilT * 0.25,
    )
    this.armL.rotation.z = lerp(this.armL.rotation.z, -0.45)
    this.armR.rotation.z = lerp(this.armR.rotation.z, 0.1)
    this.foreR.rotation.x = lerp(this.foreR.rotation.x, -0.3)
    // Keep the rifle pointed forward (local +Z). The arm chain pitches the
    // hand nearly 90°, so cancel the accumulated arm/forearm pitch or the
    // muzzle ends up aimed at the sky. Recoil kicks it up briefly.
    this.gun.rotation.x =
      -(this.armR.rotation.x + this.foreR.rotation.x) - this.recoilT * 0.25
    this.head.rotation.x = -this.recoilT * 0.08

    // Hit reaction: torso snaps back and twists, materials flash red.
    const h = this.hitT
    this.torso.rotation.z = h * 0.35 * this.hitDir
    this.body.rotation.x = -h * 0.25
    this.materials.forEach((m, i) =>
      m.color.copy(this.baseColors[i]).lerp(new THREE.Color(0xff2020), h * 0.8),
    )
    if (this.state === 'drive') {
      // Seated driving pose: hips low, legs forward, hands on the wheel.
      this.hips.position.y = lerp(this.hips.position.y, 0.55)
      this.legL.rotation.x = lerp(this.legL.rotation.x, -1.35)
      this.legR.rotation.x = lerp(this.legR.rotation.x, -1.35)
      this.kneeL.rotation.x = lerp(this.kneeL.rotation.x, 0.85)
      this.kneeR.rotation.x = lerp(this.kneeR.rotation.x, 0.85)
      this.torso.rotation.x = lerp(this.torso.rotation.x, -0.05)
      this.armR.rotation.x = lerp(this.armR.rotation.x, -1.5)
      this.armL.rotation.x = lerp(this.armL.rotation.x, -1.5)
      this.armR.rotation.z = lerp(this.armR.rotation.z, 0.3)
      this.armL.rotation.z = lerp(this.armL.rotation.z, -0.3)
      this.foreR.rotation.x = lerp(this.foreR.rotation.x, -0.4)
    }

    this.recoilT = Math.max(0, this.recoilT - dt * 7)
    this.hitT = Math.max(0, this.hitT - dt * 4)
  }
}
