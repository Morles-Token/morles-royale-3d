import * as THREE from 'three'
import type { CharacterDef } from './fixtures'

export type AnimState = 'idle' | 'walk' | 'run' | 'drive' | 'dead' | 'sit'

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

  constructor(def: CharacterDef, gunColor = 0x333333) {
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
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.7), gunM)
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.08), gunM)
    g2.position.set(0, -0.12, -0.1)
    const g3 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), gunM)
    g3.position.set(0, 0.02, 0.48)
    this.gunBody = g1
    this.gunTip = g3
    this.gun.add(g1, g2, g3)
    this.muzzle.position.set(0, 0.02, 0.65)
    this.gun.add(this.muzzle)
    this.handR.attach(this.gun)
    this.gun.position.set(-0.02, 0.04, 0.22)
  }

  setGunColor(c: number) {
    this.gun.children.forEach((m) => {
      if (m instanceof THREE.Mesh)
        (m.material as THREE.MeshStandardMaterial).color.setHex(c)
    })
  }

  /** Reshape the rifle so it roughly matches the equipped weapon. */
  setGunProfile(weaponId: string) {
    const len =
      weaponId === 'sniper'
        ? 1.6
        : weaponId === 'shotgun'
          ? 1.3
          : weaponId === 'smg'
            ? 0.8
            : weaponId === 'pistol'
              ? 0.62
              : 1
    this.gunBody.scale.z = len
    this.gunTip.scale.z = len
    this.gunTip.position.z = 0.48 * len
    this.muzzle.position.z = 0.65 * len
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

  update(dt: number, speed: number) {
    if (this.state === 'dead') {
      this.deathT = Math.min(1, this.deathT + dt * 2.5)
      this.body.rotation.x = -this.deathT * Math.PI * 0.5
      this.body.position.y = this.deathT * 0.15
      return
    }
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
      this.legL.rotation.x = this.legR.rotation.x = -1.5
      this.kneeL.rotation.x = this.kneeR.rotation.x = 1.5
    }

    this.recoilT = Math.max(0, this.recoilT - dt * 7)
    this.hitT = Math.max(0, this.hitT - dt * 4)
  }
}
