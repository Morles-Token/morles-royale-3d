import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import {
  ambienceSound,
  engineStart,
  engineStop,
  engineUpdate,
  hitSound,
  pickupSound,
  reloadSound,
  shot as gunshotSound,
  stepSound,
} from './audio'
import { Humanoid } from './humanoid'
import { CHARACTERS, heroSkin, ISLANDS, MEDKIT, WEAPONS } from './fixtures'
import { MODEL_URLS, swapWithModel } from './models'
import {
  botAccuracy,
  damageAfterObstacleCheck,
  isBlockedByObstacle,
  isWithinWeaponRange,
  projectileDamage,
  spreadOffset,
} from './combat-diagnostics'
import type { CombatDiagnostic, ShotDiagnostic } from './combat-diagnostics'
import { suburbanCollisionLayout } from './building-colliders'
import {
  cabinSurface,
  foliageSurface,
  groundSurface,
  paintedMetalSurface,
  pbr,
  rng,
  stoneSurface,
  tiled,
  woodSurface,
} from './textures'
import type { BiomeId, CharacterDef, IslandDef, WeaponDef } from './fixtures'

export type GameInput = {
  moveX: number
  moveY: number
  run: boolean
  fire: boolean
  aim: boolean
  jump: boolean
  interact: boolean
  interactHeld: boolean
  crouch: boolean
  prone: boolean
  heal: boolean
  weapon1: boolean
  weapon2: boolean
  lookDX: number
  lookDY: number
}

export type HudState = {
  hp: number
  ammo: number
  mag: number
  reloading: boolean
  weapon: string
  primaryWeapon: string
  secondaryWeapon: string | null
  activeWeapon: number
  kills: number
  alive: number
  biome: string
  biomeId: BiomeId
  canEnter: boolean
  inVehicle: boolean
  /** True when a closed door is within reach (E opens it, shots break it). */
  nearDoor: boolean
  crouching: boolean
  prone: boolean
  hostageDist: number
  hostageAngle: number
  nearHostage: boolean
  rescuing: boolean
  rescueProgress: number
  speed: number
  medkits: number
  /** 0 when not healing, otherwise progress 0..1 of the current medkit. */
  healing: number
  x: number
  z: number
  yaw: number
  over: null | 'win' | 'lose'
}

export type GameOptions = {
  characterId: string
  cosmetics?: {
    shirt?: number
    gun?: number
    vehicle?: number
    weaponSkins?: Partial<Record<string, string>>
  }
  training?: {
    mode: 'weapons' | 'bots'
    weaponId: string
    targetHp: number
    distance: number
    obstacle: 'none' | 'wall' | 'door'
    botWeaponId: string
  }
  /** Emit the shared once-per-second FPS diagnostic without enabling training. */
  debugFps?: boolean
  onDiagnostic?: (event: CombatDiagnostic) => void
  onHud: (h: HudState) => void
  onEvent?: (e: {
    type:
      | 'hit'
      | 'kill'
      | 'pickup'
      | 'damage'
      | 'destroy'
      | 'biome'
      | 'heal'
      | 'rescue'
    text?: string
  }) => void
}

const GRAVITY = 22

// ---------- world entities ----------
type Collider = {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  height: number
}

type Building = {
  group: THREE.Group
  hp: number
  maxHp: number
  colliders: Collider[]
  meshes: THREE.Mesh[]
  wallMat: THREE.MeshStandardMaterial | null
  /** Optional material list (GLB buildings) darkened as they take damage. */
  mats?: THREE.MeshStandardMaterial[]
  color: number
  alive: boolean
  w: number
  d: number
  h: number
  doors: Door[]
  light: THREE.PointLight
}

type ForestModel = {
  name: string
  scene: THREE.Group
  size: THREE.Vector3
}

type Door = {
  hinge: THREE.Group
  panel: THREE.Mesh
  collider: Collider
  hp: number
  open: boolean
  swing: number
}

type Debris = {
  mesh: THREE.Mesh
  vel: THREE.Vector3
  spin: THREE.Vector3
  life: number
}

type Vehicle = {
  group: THREE.Group
  wheels: THREE.Object3D[]
  heading: number
  speed: number
  seat: THREE.Object3D
}

type Bot = {
  h: Humanoid
  hitbox: THREE.Mesh
  hp: number
  island: IslandDef
  target: THREE.Vector3
  lastSeen: THREE.Vector3
  searchT: number
  sightT: number
  canSeePlayer: boolean
  cooldown: number
  alive: boolean
  deadTime: number
  weapon: WeaponDef
  name: string
}

type Pickup = { group: THREE.Group; weapon: WeaponDef; taken: boolean }

type Medkit = { group: THREE.Group; taken: boolean }

// Repeated props are collected here while the world is built, then flushed as
// one InstancedMesh per geometry+material pair.
type Batch = {
  geo: THREE.BufferGeometry
  mat: THREE.Material
  matrices: THREE.Matrix4[]
}

type Tracer = { line: THREE.Line; life: number }

const BRIDGE_WIDTH = 9

// Where the human player drops; buildings keep a clear landing zone around it.
const PLAYER_SPAWN = { x: 0, z: -10, clear: 25 }

// Free Fire style aim assist: while aiming, if the crosshair is within this
// angle of a bot's chest the camera drifts softly toward it.
const AIM_ASSIST_ANGLE = 0.07
const AIM_ASSIST_DISTANCE = 55

// Neon tints for the Kenney city buildings (the bloom picks them up).
const CITY_NEON = [0x00e5ff, 0xff3d9a, 0xa855f7, 0x22d3ee]

// Kenney "City Kit (Commercial)" models used on the neon island.
const CITY_MODELS = [
  'building-skyscraper-a',
  'building-skyscraper-b',
  'building-skyscraper-c',
  'building-skyscraper-d',
  'building-skyscraper-e',
  'building-a',
  'building-b',
  'building-c',
  'building-d',
]

// Kenney "City Kit (Industrial)" models for the Dunas Rojas factories.
const INDUSTRIAL_MODELS = [
  'building-a',
  'building-b',
  'building-c',
  'building-d',
  'building-e',
  'building-f',
  'building-g',
  'building-h',
  'building-i',
  'building-j',
  'building-k',
  'building-l',
]

// Industrial debris (containers, fuel tanks, chimneys) scattered on the sand.
const INDUSTRIAL_PROPS = [
  'shipping-container-a',
  'shipping-container-b',
  'shipping-container-c',
  'detail-tank',
  'detail-tank-large',
  'chimney-medium',
]

// Kenney "Mini Forest" vegetation used on the central tropical island.
const FOREST_MODELS = [
  'tree',
  'tree-high',
  'plant',
  'rocks-low',
  'rocks-high',
  'stones',
  'patch-grass',
  'patch-dirt',
]

// Kenney "City Kit (Suburban)" houses for the central island.
const SUBURBAN_MODELS = [
  'building-type-a',
  'building-type-b',
  'building-type-c',
  'building-type-d',
  'building-type-e',
  'building-type-f',
  'building-type-g',
  'building-type-h',
  'building-type-i',
  'building-type-j',
  'building-type-k',
  'building-type-l',
  'building-type-m',
  'building-type-n',
  'building-type-o',
  'building-type-p',
  'building-type-q',
  'building-type-r',
  'building-type-s',
  'building-type-t',
  'building-type-u',
]

// Kenney "Platformer Kit" decorations for the central and snow islands.
const PLATFORMER_MODELS = [
  'tree',
  'tree-snow',
  'tree-pine-snow',
  'tree-pine-snow-small',
  'hedge',
  'plant',
  'flowers',
  'mushrooms',
  'rocks',
  'stones',
  'fence-straight',
  'sign',
  'crate',
  'barrel',
  'block-grass-low-large',
  'block-snow-low-large',
]

const PLATFORMER_TROPICAL = [
  'tree',
  'hedge',
  'plant',
  'flowers',
  'mushrooms',
  'rocks',
  'stones',
  'fence-straight',
  'sign',
  'crate',
  'barrel',
  'block-grass-low-large',
]

const PLATFORMER_SNOW = [
  'tree-snow',
  'tree-pine-snow',
  'tree-pine-snow-small',
  'rocks',
  'stones',
  'fence-straight',
  'sign',
  'crate',
  'barrel',
  'block-snow-low-large',
]

// Target height (metres) for each platformer decoration.
const PLATFORMER_SCALE: Record<string, number> = {
  tree: 7,
  'tree-snow': 7,
  'tree-pine-snow': 6,
  'tree-pine-snow-small': 3.2,
  hedge: 1.8,
  plant: 1.6,
  flowers: 0.9,
  mushrooms: 0.8,
  rocks: 1.5,
  stones: 0.8,
  'fence-straight': 2,
  sign: 2.6,
  crate: 1.4,
  barrel: 1.5,
  'block-grass-low-large': 2.4,
  'block-snow-low-large': 2.4,
}

// Kenney "Holiday Kit" decorations for the winter village on the snow island.
const HOLIDAY_MODELS = [
  'tree-snow-a',
  'tree-snow-b',
  'tree-snow-c',
  'tree-decorated-snow',
  'snowman',
  'snowman-hat',
  'lantern',
  'present-a-cube',
  'present-a-rectangle',
  'present-b-cube',
  'present-b-round',
  'reindeer',
  'sled',
  'sled-long',
  'candy-cane-red',
  'candy-cane-green',
  'snow-pile',
  'snow-flat',
  'snow-flat-large',
  'rocks-large',
  'rocks-medium',
  'rocks-small',
  'wreath',
  'nutcracker',
  'gingerbread-man',
]

// Modular log-cabin parts from the same kit (assembled in buildCabin).
const CABIN_PARTS = [
  'cabin-wall',
  'cabin-doorway',
  'cabin-window-a',
  'cabin-roof',
  'cabin-roof-snow',
  'cabin-roof-snow-chimney',
  'cabin-roof-top',
  'floor-wood-snow',
]

const HOLIDAY_SCALE: Record<string, number> = {
  'tree-snow-a': 5.5,
  'tree-snow-b': 5.5,
  'tree-snow-c': 5,
  'tree-decorated-snow': 6,
  snowman: 2.2,
  'snowman-hat': 2.4,
  lantern: 3.2,
  'present-a-cube': 1,
  'present-a-rectangle': 1,
  'present-b-cube': 1,
  'present-b-round': 1,
  reindeer: 2.2,
  sled: 1.6,
  'sled-long': 2.2,
  'candy-cane-red': 1.6,
  'candy-cane-green': 1.6,
  'snow-pile': 1.6,
  'snow-flat': 6,
  'snow-flat-large': 9,
  'rocks-large': 3,
  'rocks-medium': 2.2,
  'rocks-small': 1.4,
  wreath: 1.2,
  nutcracker: 2.6,
  'gingerbread-man': 1.6,
}

export class Game {
  private renderer: THREE.WebGLRenderer
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(70, 1, 0.1, 2000)
  private timer = new THREE.Timer()
  private sun: THREE.DirectionalLight
  private hemi: THREE.HemisphereLight
  private raf = 0
  private container: HTMLElement
  private opts: GameOptions
  private disposed = false
  private mobile: boolean
  private trainingFpsTime = 0
  private trainingFrames = 0
  private trainingTarget: { mesh: THREE.Mesh; hp: number; maxHp: number } | null = null
  private debugFrameMs: number[] = []
  private debugWindowMs = 0
  private debugVisionRaycasts = 0

  input: GameInput = {
    moveX: 0,
    moveY: 0,
    run: false,
    fire: false,
    aim: false,
    jump: false,
    interact: false,
    interactHeld: false,
    crouch: false,
    prone: false,
    heal: false,
    weapon1: false,
    weapon2: false,
    lookDX: 0,
    lookDY: 0,
  }

  // player
  private player: Humanoid
  private pos = new THREE.Vector3(PLAYER_SPAWN.x, 0, PLAYER_SPAWN.z)
  private vy = 0
  private grounded = true
  private yaw = 0
  private pitch = 0.18
  private hp = 100
  private weapons: [WeaponDef, WeaponDef | null] = [WEAPONS[0], null]
  private ammoBySlot: [number, number] = [WEAPONS[0].mag, 0]
  private activeWeapon = 0
  private reloadT = 0
  private fireCd = 0
  private kills = 0
  private medkits = 0
  private healT = 0
  private vehicle: Vehicle | null = null
  private camKick = 0
  private over: HudState['over'] = null
  private character: CharacterDef
  private crouching = false
  private prone = false
  private rescueTimer = 0

  private buildings: Building[] = []
  /** Trunk and rock-base footprints for decorative GLB props. */
  private propColliders: Collider[] = []
  private trainingColliders: Collider[] = []
  private cityModelsPromise: Promise<THREE.Group[] | null> | null = null
  private industrialModelsPromise: Promise<THREE.Group[] | null> | null = null
  private industrialPropsPromise: Promise<THREE.Group[] | null> | null = null
  private forestModelsPromise: Promise<ForestModel[] | null> | null = null
  private suburbanModelsPromise: Promise<THREE.Group[] | null> | null = null
  private platformerModelsPromise: Promise<ForestModel[] | null> | null = null
  private holidayModelsPromise: Promise<ForestModel[] | null> | null = null
  private cabinPartsPromise: Promise<Record<string, THREE.Group> | null> | null =
    null
  private debris: Debris[] = []
  private vehicles: Vehicle[] = []
  private bots: Bot[] = []
  private pickups: Pickup[] = []
  private medkitPickups: Medkit[] = []
  private batches = new Map<string, Batch>()
  private tracers: Tracer[] = []
  private sparks: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = []
  private flash: THREE.Mesh
  private snow: THREE.Points
  private biome: IslandDef = ISLANDS[0]
  private hudTimer = 0
  private lightTimer = 0
  private raycaster = new THREE.Raycaster()
  private solidTargets: THREE.Object3D[] = []
  private matCache = new Map<number, THREE.MeshStandardMaterial>()
  private stepTimer = 0
  private ambienceTimer = 0
  private wood = woodSurface(0x8b5a2b, 1)
  private wallMaps = new Map<string, ReturnType<typeof cabinSurface>>()
  private unitBox = new THREE.BoxGeometry(1, 1, 1)
  private unitRock = new THREE.DodecahedronGeometry(1)
  private cones = [
    new THREE.ConeGeometry(2, 2, 7),
    new THREE.ConeGeometry(1.5, 2, 7),
    new THREE.ConeGeometry(1, 2, 7),
  ]
  private bridges: { a: THREE.Vector2; b: THREE.Vector2 }[] = []
  private hostage: {
    h: Humanoid
    pos: THREE.Vector3
    island: IslandDef
    rescued: boolean
  } | null = null
  private hills: { x: number; z: number; r: number; h: number }[] = []
  private groundMeshes: THREE.Mesh[] = []
  private birds: {
    group: THREE.Group
    wingL: THREE.Mesh
    wingR: THREE.Mesh
    radius: number
    angle: number
    speed: number
    height: number
  }[] = []

  private get weapon() {
    return this.weapons[this.activeWeapon]!
  }

  private set weapon(value: WeaponDef) {
    this.weapons[this.activeWeapon] = value
  }

  private get ammo() {
    return this.ammoBySlot[this.activeWeapon]
  }

  private set ammo(value: number) {
    this.ammoBySlot[this.activeWeapon] = value
  }

  constructor(container: HTMLElement, opts: GameOptions) {
    this.container = container
    this.opts = opts
    this.mobile = matchMedia('(pointer: coarse)').matches
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.mobile,
      powerPreference: 'high-performance',
    })
    if (opts.debugFps) this.renderer.info.autoReset = false
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, this.mobile ? 1.25 : 1.75),
    )
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 0.5
    container.appendChild(this.renderer.domElement)
    this.renderer.domElement.style.touchAction = 'none'

    // Post-processing: scene -> ambient occlusion (desktop only; it re-renders
    // normals and costs too much on Android GPUs) -> bloom -> tone mapping/sRGB.
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    if (!this.mobile) {
      const ao = new GTAOPass(
        this.scene,
        this.camera,
        container.clientWidth,
        container.clientHeight,
      )
      ao.updateGtaoMaterial({
        radius: 0.6,
        distanceExponent: 1,
        thickness: 1,
        scale: 1,
      })
      ao.blendIntensity = 0.55
      this.composer.addPass(ao)
    }
    this.bloom = new UnrealBloomPass(
      new THREE.Vector2(256, 256),
      0.5,
      0.45,
      0.95,
    )
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())

    this.scene.background = new THREE.Color(ISLANDS[0].sky)
    this.scene.fog = new THREE.Fog(ISLANDS[0].fog, 180, 1000)
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9fbf8a, 1.2) // soft ambient fill
    this.scene.add(this.hemi)
    this.sun = new THREE.DirectionalLight(0xffffff, 2.0)
    this.sun.castShadow = true
    const sm = this.mobile ? 1024 : 2048
    this.sun.shadow.mapSize.set(sm, sm)
    const sc = this.sun.shadow.camera
    sc.left = sc.bottom = -45
    sc.right = sc.top = 45
    sc.far = 200
    this.sun.shadow.bias = -0.0005
    this.scene.add(this.sun, this.sun.target)
    if (!opts.training) void this.loadEnvironment()

    if (opts.training) {
      const weapon = WEAPONS.find((item) => item.id === opts.training?.weaponId)
      if (weapon) {
        this.weapons = [weapon, null]
        this.ammoBySlot = [weapon.mag, 0]
      }
      this.pos.set(0, 0, 0)
      this.yaw = 0
      this.pitch = 0
    }

    this.character =
      CHARACTERS.find((c) => c.id === opts.characterId) ?? CHARACTERS[0]
    const def = opts.cosmetics?.shirt
      ? { ...this.character, shirt: opts.cosmetics.shirt }
      : this.character
    this.player = new Humanoid(
      def,
      opts.cosmetics?.gun ?? WEAPONS[0].color,
      heroSkin(this.character.id),
    )
    this.player.setGunProfile(this.weapon.id)
    this.player.setWeaponSkin(opts.cosmetics?.weaponSkins?.[this.weapon.id] ?? 'morles-void')
    this.scene.add(this.player.root)

    // HDR colours (> 1) make emissive effects pick up bloom.
    const flashMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffd27a).multiplyScalar(4),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), flashMat)
    this.flash.visible = false
    this.scene.add(this.flash)

    const snowGeo = new THREE.BufferGeometry()
    const pts = new Float32Array(2600 * 3)
    for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 60
    snowGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3))
    this.snow = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.18,
        transparent: true,
        opacity: 0.85,
      }),
    )
    this.snow.visible = false
    this.scene.add(this.snow)

    if (opts.training) this.buildTrainingWorld(opts.training)
    else {
      this.buildWorld()
      this.flushInstances()
      this.addBirds()
    }
    this.resize()
    window.addEventListener('resize', this.resize)
    this.loop()
  }

  // ---------- helpers ----------
  private buildTrainingWorld(training: NonNullable<GameOptions['training']>) {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    this.scene.add(floor)
    this.scene.background = new THREE.Color(0x111827)
    this.scene.fog = new THREE.Fog(0x111827, 100, 240)
    this.hemi.color.set(0xdbeafe)
    this.sun.position.set(-20, 35, -10)
    this.sun.target.position.set(0, 0, 20)

    const distance = THREE.MathUtils.clamp(training.distance, 5, 100)
    if (training.obstacle !== 'none') {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(8, 4, 0.7),
        new THREE.MeshStandardMaterial({
          color: training.obstacle === 'door' ? 0x8b5a2b : 0x64748b,
          roughness: 0.85,
        }),
      )
      wall.position.set(0, 2, distance * 0.5)
      wall.castShadow = true
      wall.receiveShadow = true
      wall.userData.trainingObstacle = training.obstacle
      this.scene.add(wall)
      this.solidTargets.push(wall)
      this.trainingColliders.push({
        minX: -4,
        maxX: 4,
        minZ: distance * 0.5 - 0.35,
        maxZ: distance * 0.5 + 0.35,
        height: 4,
      })
    }

    if (training.mode === 'bots') {
      const botWeapon = WEAPONS.find((item) => item.id === training.botWeaponId) ?? WEAPONS[0]
      this.addBot(0, distance, ISLANDS[0], CHARACTERS[1], botWeapon)
      this.bots[0].cooldown = 0.2
      return
    }

    const target = new THREE.Mesh(
      new THREE.BoxGeometry(1, 2, 0.7),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x052e16,
        roughness: 0.55,
      }),
    )
    target.position.set(0, 1, distance)
    target.castShadow = true
    target.userData.trainingTarget = true
    this.scene.add(target)
    this.trainingTarget = {
      mesh: target,
      hp: Math.max(1, training.targetHp),
      maxHp: Math.max(1, training.targetHp),
    }
  }

  private mat(color: number) {
    let m = this.matCache.get(color)
    if (!m) {
      // Flat, vivid colours: the clean low-poly look.
      m = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0,
      })
      this.matCache.set(color, m)
    }
    return m
  }

  private boxMesh(w: number, h: number, d: number, m: THREE.Material) {
    const mesh = new THREE.Mesh(this.unitBox, m)
    mesh.scale.set(w, h, d)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }

  private islandAt(x: number, z: number) {
    return (
      ISLANDS.find(
        (i) => Math.hypot(x - i.center[0], z - i.center[1]) < i.radius,
      ) ?? null
    )
  }

  private onLand(x: number, z: number) {
    if (this.islandAt(x, z)) return true
    const p = new THREE.Vector2(x, z)
    return this.bridges.some(({ a, b }) => {
      const ab = b.clone().sub(a)
      const t = THREE.MathUtils.clamp(
        p.clone().sub(a).dot(ab) / ab.lengthSq(),
        0,
        1,
      )
      return a.clone().addScaledVector(ab, t).distanceTo(p) < BRIDGE_WIDTH / 2
    })
  }

  private collides(x: number, z: number, r: number, y = 0) {
    for (const b of this.buildings) {
      if (!b.alive) continue
      for (const c of b.colliders) {
        if (y > c.height) continue
        if (
          x + r > c.minX &&
          x - r < c.maxX &&
          z + r > c.minZ &&
          z - r < c.maxZ
        )
          return true
      }
    }
    for (const c of this.propColliders) {
      if (
        y <= c.height &&
        x + r > c.minX &&
        x - r < c.maxX &&
        z + r > c.minZ &&
        z - r < c.maxZ
      )
        return true
    }
    if (this.opts.training)
      for (const c of this.trainingColliders) {
        if (
          y <= c.height &&
          x + r > c.minX &&
          x - r < c.maxX &&
          z + r > c.minZ &&
          z - r < c.maxZ
        )
          return true
      }
    return false
  }

  private switchWeapon(slot: number) {
    if (
      slot < 0 ||
      slot > 1 ||
      !this.weapons[slot] ||
      slot === this.activeWeapon
    )
      return
    this.activeWeapon = slot
    this.reloadT = 0
    this.player.setGunProfile(this.weapon.id)
    if (!this.opts.cosmetics?.gun) this.player.setGunColor(this.weapon.color)
    this.player.setWeaponSkin(
      this.opts.cosmetics?.weaponSkins?.[this.weapon.id] ?? 'morles-void',
    )
  }

  private playSound(
    kind: 'shot' | 'reload' | 'step' | 'hit' | 'pickup' | 'ambience',
    weaponId?: string,
  ) {
    // All synthesis lives in audio.ts; the context stays silent until a
    // user gesture unlocks it.
    switch (kind) {
      case 'shot':
        gunshotSound(weaponId ?? this.weapon.id)
        break
      case 'reload':
        reloadSound()
        break
      case 'step':
        stepSound()
        break
      case 'hit':
        hitSound()
        break
      case 'pickup':
        pickupSound()
        break
      case 'ambience':
        ambienceSound()
        break
    }
  }

  /** Random free point on an island, or null when it's too crowded. */
  private freeSpot(
    island: IslandDef,
    r: () => number,
    margin: number,
    minDist = 0,
    clearSpawn = false,
  ) {
    for (let tries = 0; tries < 80; tries++) {
      const a = r() * Math.PI * 2
      const d = minDist + Math.sqrt(r()) * (island.radius - margin - minDist)
      const x = island.center[0] + Math.cos(a) * d
      const z = island.center[1] + Math.sin(a) * d
      if (this.collides(x, z, margin)) continue
      // Never drop props, bots or loot inside a house's interior.
      if (this.insideBuilding(x, z, 0)) continue
      if (
        clearSpawn &&
        Math.hypot(x - PLAYER_SPAWN.x, z - PLAYER_SPAWN.z) < PLAYER_SPAWN.clear
      )
        continue
      // Keep props, bots, loot and the hostage off the hills.
      if (this.groundHeight(x, z) > 1.2) continue
      return [x, z] as const
    }
    return null
  }

  /** Terrain height at a world point (0 on flat ground, rises over hills). */
  private groundHeight(x: number, z: number) {
    let h = 0
    for (const hill of this.hills) {
      const d = Math.hypot(x - hill.x, z - hill.z)
      if (d >= hill.r) continue
      const k = 1 - d / hill.r
      h += hill.h * k * k * (3 - 2 * k)
    }
    return h
  }

  /** True when the point lies inside a building's footprint (plus a pad). */
  private insideBuilding(x: number, z: number, pad = 0) {
    for (const b of this.buildings) {
      if (!b.alive) continue
      if (
        x > b.group.position.x - b.w / 2 - pad &&
        x < b.group.position.x + b.w / 2 + pad &&
        z > b.group.position.z - b.d / 2 - pad &&
        z < b.group.position.z + b.d / 2 + pad
      )
        return true
    }
    return false
  }

  /** Queues every mesh of a temporary prop group as an instance; the group itself is discarded. */
  private instanceProp(g: THREE.Group) {
    g.updateMatrixWorld(true)
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const key = `${o.geometry.uuid}:${(o.material as THREE.Material).uuid}`
      let b = this.batches.get(key)
      if (!b)
        this.batches.set(
          key,
          (b = {
            geo: o.geometry,
            mat: o.material as THREE.Material,
            matrices: [],
          }),
        )
      b.matrices.push(o.matrixWorld.clone())
    })
  }

  private flushInstances() {
    for (const b of this.batches.values()) {
      const im = new THREE.InstancedMesh(b.geo, b.mat, b.matrices.length)
      b.matrices.forEach((m, i) => im.setMatrixAt(i, m))
      im.castShadow = true
      im.receiveShadow = true
      im.computeBoundingSphere()
      this.scene.add(im)
      this.solidTargets.push(im)
    }
    this.batches.clear()
  }

  // ---------- world ----------
  private buildWorld() {
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(3600, 3600),
      new THREE.MeshStandardMaterial({
        color: 0x2fb8e0,
        roughness: 0.2,
        metalness: 0.05,
        transparent: true,
        opacity: 0.9,
      }),
    )
    water.rotation.x = -Math.PI / 2
    water.position.y = -0.6
    water.receiveShadow = true
    water.name = 'water'
    this.scene.add(water)

    const center = ISLANDS[0]
    for (const isl of ISLANDS) {
      const ground = new THREE.Mesh(
        new THREE.CylinderGeometry(isl.radius, isl.radius + 6, 2, 72),
        pbr(groundSurface(isl.id, isl.ground)),
      )
      ground.position.set(isl.center[0], -1, isl.center[1])
      ground.receiveShadow = true
      ground.userData.island = isl
      this.groundMeshes.push(ground)
      this.scene.add(ground)
      const beach = new THREE.Mesh(
        new THREE.TorusGeometry(isl.radius + 1.5, 1.6, 6, 72),
        this.mat(
          isl.id === 'snow'
            ? 0xeaf4ff
            : isl.id === 'urban'
              ? 0x7d8798
              : 0xf7e3b0,
        ),
      )
      beach.receiveShadow = true
      beach.rotation.x = Math.PI / 2
      beach.position.set(isl.center[0], -0.5, isl.center[1])
      this.scene.add(beach)
      if (isl !== center) this.addBridge(center, isl)
    }

    const r = rng(1337)
    for (const isl of ISLANDS) this.populateIsland(isl, r)
    this.placeHostage(r)
    this.deformGrounds()
  }

  private addBridge(a: IslandDef, b: IslandDef) {
    const A = new THREE.Vector2(...a.center)
    const B = new THREE.Vector2(...b.center)
    const dir = B.clone().sub(A).normalize()
    const start = A.clone().addScaledVector(dir, a.radius - 4)
    const end = B.clone().addScaledVector(dir, -(b.radius - 4))
    this.bridges.push({ a: start, b: end })
    const len = start.distanceTo(end)
    const mid = start.clone().add(end).multiplyScalar(0.5)
    const deck = this.boxMesh(
      BRIDGE_WIDTH,
      0.4,
      len,
      pbr(tiled(this.wood, 1, len / 8)),
    )
    deck.position.set(mid.x, -0.15, mid.y)
    deck.rotation.y = Math.atan2(dir.x, dir.y)
    this.scene.add(deck)
    for (let s = -1; s <= 1; s += 2) {
      const rail = this.boxMesh(0.3, 0.8, len, this.mat(0x5c3a1a))
      rail.position.set(
        mid.x + dir.y * s * (BRIDGE_WIDTH / 2),
        0.4,
        mid.y - dir.x * s * (BRIDGE_WIDTH / 2),
      )
      rail.rotation.y = deck.rotation.y
      this.scene.add(rail)
    }
  }

  private populateIsland(isl: IslandDef, r: () => number) {
    const style = {
      tropical: {
        walls: [0xf4e1c1, 0xd9a066, 0xa3d9c9],
        roof: 0x9c3d2e,
        count: 14,
        floors: [1, 2],
      },
      snow: {
        walls: [0x8b5a2b, 0x6d4422, 0xa0522d],
        roof: 0xf8fafc,
        count: 14,
        floors: [1, 2],
      },
      desert: {
        walls: [0xd2a46c, 0xc28e56, 0xe8c48f],
        roof: 0xb07a43,
        count: 15,
        floors: [1, 2],
      },
      urban: {
        walls: [0x7c3aed, 0x0ea5e9, 0xec4899, 0x334155],
        roof: 0x1f2937,
        count: 22,
        floors: [3, 7],
      },
    }[isl.id]
    const central = isl === ISLANDS[0]
    const spot = (
      margin: number,
      minDist: number,
      place: (x: number, z: number) => void,
      clearSpawn = false,
    ) => {
      const p = this.freeSpot(isl, r, margin, minDist, clearSpawn)
      if (p) place(p[0], p[1])
    }

    for (let i = 0; i < style.count; i++) {
      const urban = isl.id === 'urban'
      const desert = isl.id === 'desert'
      if (urban) {
        // Neon City: Kenney skyscrapers (GLB) instead of the box houses.
        const w = 10 + r() * 8
        const d = 10 + r() * 8
        const height = 30 + r() * 40
        spot(
          Math.max(w, d) / 2 + 3,
          central ? 14 : 6,
          (x, z) => this.addCityBuilding(x, z, w, d, height, i),
          false,
        )
        continue
      }
      if (desert) {
        // Dunas Rojas: industrial factories and warehouses (GLB).
        const w = 14 + r() * 10
        const d = 12 + r() * 10
        const height = 10 + r() * 14
        spot(
          Math.max(w, d) / 2 + 3,
          central ? 14 : 6,
          (x, z) => this.addIndustrialBuilding(x, z, w, d, height, i),
          false,
        )
        continue
      }
      if (isl.id === 'tropical') {
        // Isla Central: Kenney suburban neighbourhood (GLB houses).
        const w = 12 + r() * 6
        const d = 12 + r() * 6
        const height = 7 + r() * 3
        spot(
          Math.max(w, d) / 2 + 3,
          central ? 14 : 6,
          (x, z) => this.addSuburbanBuilding(x, z, w, d, height, i),
          true,
        )
        continue
      }
      // Picos Helados: modular Kenney holiday cabins (log walls + snow roof).
      const w = 12 + r() * 6
      const d = 12 + r() * 6
      const height = 5 + r() * 1.5
      spot(
        Math.max(w, d) / 2 + 3,
        central ? 14 : 6,
        (x, z) => this.addCabinBuilding(x, z, w, d, height, i),
        true,
      )
    }

    // Rolling hills (walkable relief) placed away from buildings and props.
    this.addHills(isl, r)

    // Vegetation / props per biome, rendered as InstancedMesh batches.
    const mats = this.propMaterials()
    // The central island gets the Kenney mini-forest below instead of palms.
    const props = isl.id === 'urban' ? 16 : isl.id === 'tropical' ? 0 : 34
    for (let i = 0; i < props; i++) {
      const p = this.freeSpot(isl, r, 1.5, 4)
      if (!p) continue
      const g = new THREE.Group()
      const part = (geo: THREE.BufferGeometry, m: THREE.Material) => {
        const mesh = new THREE.Mesh(geo, m)
        g.add(mesh)
        return mesh
      }
      if (isl.id === 'snow') {
        const trunk = part(this.unitBox, mats.pineTrunk)
        trunk.scale.set(0.4, 1.2, 0.4)
        trunk.position.y = 0.6
        this.cones.forEach(
          (geo, k) =>
            (part(geo, k === 2 ? mats.snowCap : mats.pine).position.y =
              1.8 + k * 1.2),
        )
      } else if (isl.id === 'desert') {
        if (r() < 0.6) {
          const body = part(this.unitBox, mats.cactus)
          body.scale.set(0.6, 3, 0.6)
          body.position.y = 1.5
          const arm1 = part(this.unitBox, mats.cactus)
          arm1.scale.set(0.4, 1.2, 0.4)
          arm1.position.set(0.6, 2, 0)
          const arm2 = part(this.unitBox, mats.cactus)
          arm2.scale.set(0.4, 1, 0.4)
          arm2.position.set(-0.6, 1.6, 0)
        } else {
          const rock = part(this.unitRock, mats.rock)
          rock.scale.setScalar(1 + r() * 1.2)
          rock.position.y = 0.5
        }
      } else {
        const pole = part(this.unitBox, mats.pole)
        pole.scale.set(0.2, 5, 0.2)
        pole.position.y = 2.5
        const lamp = part(this.unitBox, i % 2 ? mats.neonPink : mats.neonCyan)
        lamp.scale.set(0.8, 0.25, 0.4)
        lamp.position.set(0.3, 5, 0)
      }
      g.position.set(p[0], 0, p[1])
      g.rotation.y = r() * Math.PI * 2
      this.instanceProp(g)
    }

    // Central island: Kenney mini-forest (trees, plants, rocks, patches).
    if (isl.id === 'tropical') this.scatterForest(isl, r)
    // Platformer decorations on the central and snow islands.
    if (isl.id === 'tropical' || isl.id === 'snow')
      this.scatterPlatformer(isl, r)
    // Winter village decorations on the snow island.
    if (isl.id === 'snow') this.scatterHoliday(isl, r)

    // Post-apocalyptic debris on the desert island: containers, fuel tanks
    // and chimneys that block movement and can be destroyed.
    if (isl.id === 'desert') {
      for (let i = 0; i < 18; i++) {
        const p = this.freeSpot(isl, r, 2.5, 5)
        if (p) this.addIndustrialProp(p[0], p[1], i)
      }
    }

    // Scattered boulders on every island (instanced too).
    for (let i = 0; i < 8; i++) {
      const p = this.freeSpot(isl, r, 1.5, 4)
      if (!p) continue
      const g = new THREE.Group()
      const rock = new THREE.Mesh(
        this.unitRock,
        isl.id === 'snow' ? mats.snowRock : mats.rock,
      )
      rock.scale.set(0.5 + r() * 0.8, 0.4 + r() * 0.5, 0.5 + r() * 0.8)
      rock.position.y = 0.2
      g.add(rock)
      g.position.set(p[0], 0, p[1])
      g.rotation.y = r() * Math.PI * 2
      this.instanceProp(g)
    }

    // Two drivable jeeps per island.
    for (let i = 0; i < 2; i++)
      spot(3.5, 8, (x, z) => this.addVehicle(x, z, r() * Math.PI * 2))

    // Loot: weapons and medkits dropped on the ground.
    for (let i = 0; i < 6; i++)
      spot(1.2, 3, (x, z) =>
        this.addPickup(
          x,
          z,
          WEAPONS[1 + Math.floor(r() * (WEAPONS.length - 1))],
        ),
      )
    for (let i = 0; i < 4; i++) spot(1.2, 3, (x, z) => this.addMedkit(x, z))

    // Enemies: 34 bots spread over the four islands (10 central, 8 on each
    // other island) plus the human player = 35 combatants per match.
    const botCount = central ? 10 : 8
    const opponents = CHARACTERS.filter(
      (character) => character.id !== this.character.id,
    )
    for (let i = 0; i < botCount; i++)
      spot(1, central ? 30 : 5, (x, z) =>
        this.addBot(
          x,
          z,
          isl,
          opponents[i % opponents.length],
          WEAPONS[Math.floor(r() * WEAPONS.length)],
        ),
      )
  }

  /** Gentle rolling hills so the map isn't completely flat. */
  private addHills(isl: IslandDef, r: () => number) {
    const count = isl.id === 'urban' ? 2 : isl.id === 'tropical' ? 5 : 4
    for (let i = 0; i < count; i++) {
      const hr = 16 + r() * 16
      const hh = 3.5 + r() * 5
      const p = this.freeSpot(
        isl,
        r,
        hr + 3,
        isl === ISLANDS[0] ? 30 : 12,
        isl === ISLANDS[0],
      )
      if (!p) continue
      this.hills.push({ x: p[0], z: p[1], r: hr, h: hh })
    }
  }

  /** Displaces each island's top surface to match the generated hills. */
  private deformGrounds() {
    for (const mesh of this.groundMeshes) {
      const isl = mesh.userData.island as IslandDef
      const geo = mesh.geometry as THREE.BufferGeometry
      const pos = geo.attributes.position as THREE.BufferAttribute
      const cx = isl.center[0]
      const cz = isl.center[1]
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) < 0.5) continue // only the top surface
        const wx = cx + pos.getX(i)
        const wz = cz + pos.getZ(i)
        pos.setY(i, 1 + this.groundHeight(wx, wz))
      }
      pos.needsUpdate = true
      geo.computeVertexNormals()
    }
  }

  /** Optional HDRI sky + image-based lighting (falls back to the biome sky). */
  private async loadEnvironment() {
    try {
      const { RGBELoader } = await import(
        'three/examples/jsm/loaders/RGBELoader.js'
      )
      const tex = await new RGBELoader().loadAsync(
        '/textures/golden_gate_hills_2k.hdr',
      )
      if (this.disposed) return
      tex.mapping = THREE.EquirectangularReflectionMapping
      // Prefilter once: the PMREM result drives both the sky and the IBL.
      const pmrem = new THREE.PMREMGenerator(this.renderer)
      const env = pmrem.fromEquirectangular(tex).texture
      pmrem.dispose()
      tex.dispose()
      // The HDRI is used as the SKY only. Making it scene.environment as well
      // made the ground and water reflect the clouds (the floor looked
      // painted with sky/clouds), so the image-based lighting stays off and
      // the sun + hemisphere lights keep the clean stylised look.
      this.scene.background = env
      this.scene.backgroundIntensity = 0.45
    } catch (err) {
      console.warn(
        'HDRI no disponible; se mantiene el cielo por bioma.',
        err,
      )
    }
  }

  /** Simple birds (two flapping wings) circling high in the sky. */
  private addBirds() {
    const mat = new THREE.MeshBasicMaterial({ color: 0x2f3540 })
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Group()
      const wing = (side: number) => {
        const w = new THREE.Mesh(this.unitBox, mat)
        w.scale.set(1.6, 0.06, 0.5)
        w.position.x = side * 0.9
        g.add(w)
        return w
      }
      const wingL = wing(-1)
      const wingR = wing(1)
      g.position.set(
        (Math.random() - 0.5) * 300,
        34 + Math.random() * 20,
        (Math.random() - 0.5) * 300,
      )
      this.scene.add(g)
      this.birds.push({
        group: g,
        wingL,
        wingR,
        radius: 30 + Math.random() * 60,
        angle: Math.random() * Math.PI * 2,
        speed: 0.05 + Math.random() * 0.1,
        height: 34 + Math.random() * 20,
      })
    }
  }

  private propMats: ReturnType<typeof propMaterials> | null = null
  private propMaterials() {
    return (this.propMats ??= propMaterials(this.mat(0x222831)))
  }

  private addBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    floors: number,
    color: number,
    roof: number,
  ) {
    const h = floors * 3
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const key = String(color)
    let maps = this.wallMaps.get(key)
    if (!maps) this.wallMaps.set(key, (maps = cabinSurface(color, color)))
    // Each building owns its material so damage can darken it independently.
    const wallMat = pbr(tiled(maps, Math.max(1, Math.round(w / 3)), floors))
    const meshes: THREE.Mesh[] = []
    const colliders: Collider[] = []
    // solid=false adds the mesh (so bullets still hit it) without an AABB:
    // lintels above doors/windows must never block the walkable opening.
    const wall = (
      px: number,
      py: number,
      pz: number,
      sx: number,
      sy: number,
      sz: number,
      solid = true,
    ) => {
      if (sx <= 0 || sy <= 0 || sz <= 0) return
      const mesh = this.boxMesh(sx, sy, sz, wallMat)
      mesh.position.set(px, py, pz)
      group.add(mesh)
      meshes.push(mesh)
      if (!solid) return
      colliders.push({
        minX: x + px - sx / 2,
        maxX: x + px + sx / 2,
        minZ: z + pz - sz / 2,
        maxZ: z + pz + sz / 2,
        height: py + sy / 2,
      })
    }

    const t = 0.35
    const doorW = 2
    const doorH = 2.2
    const frontZ = d / 2 - t / 2
    wall(-(w + doorW) / 4, h / 2, frontZ, (w - doorW) / 2, h, t)
    wall((w + doorW) / 4, h / 2, frontZ, (w - doorW) / 2, h, t)
    wall(0, (h + doorH) / 2, frontZ, doorW, h - doorH, t, false)

    // Door leaf, hinged on the left side of the opening. It is a thin slab
    // across the doorway (wide in X, thin in Z) so it reads like a real door.
    const doorPanel = this.boxMesh(
      doorW - 0.1,
      doorH * 0.94,
      0.1,
      this.mat(0x6b4a2b),
    )
    const hinge = new THREE.Group()
    hinge.position.set(-doorW / 2 + 0.05, 0, frontZ - t / 2 - 0.05)
    doorPanel.position.set((doorW - 0.1) / 2, (doorH * 0.94) / 2, 0)
    hinge.add(doorPanel)
    group.add(hinge)
    const doorCollider: Collider = {
      minX: x - doorW / 2,
      maxX: x + doorW / 2,
      minZ: z + frontZ - 0.42,
      maxZ: z + frontZ - 0.05,
      height: doorH * 0.94,
    }
    colliders.push(doorCollider)
    const door: Door = {
      hinge,
      panel: doorPanel,
      collider: doorCollider,
      hp: 50,
      open: false,
      swing: 0,
    }

    // Interior light so rooms are readable once the roof blocks the sun.
    const interiorLight = new THREE.PointLight(0xffe3b8, 30, 30, 2)
    interiorLight.position.set(0, Math.min(h - 0.6, 3), 0)
    group.add(interiorLight)

    const windowW = Math.min(1.6, w * 0.28)
    const windowBottom = 0.9
    const windowTop = 2.1
    const backZ = -d / 2 + t / 2
    wall(-(w + windowW) / 4, h / 2, backZ, (w - windowW) / 2, h, t)
    wall((w + windowW) / 4, h / 2, backZ, (w - windowW) / 2, h, t)
    wall(0, windowBottom / 2, backZ, windowW, windowBottom, t)
    wall(0, (windowTop + h) / 2, backZ, windowW, h - windowTop, t, false)

    for (const side of [-1, 1]) {
      const sideX = side * (w / 2 - t / 2)
      wall(sideX, h / 2, -(d + windowW) / 4, t, h, (d - windowW) / 2)
      wall(sideX, h / 2, (d + windowW) / 4, t, h, (d - windowW) / 2)
      wall(sideX, windowBottom / 2, 0, t, windowBottom, windowW)
      wall(sideX, (windowTop + h) / 2, 0, t, h - windowTop, windowW, false)
    }

    // Interior partition with a walk-through opening between the two rooms.
    const partitionZ = 0
    const partitionDoor = 1.8
    wall(
      -(w + partitionDoor) / 4,
      h / 2,
      partitionZ,
      (w - partitionDoor) / 2,
      h,
      t,
    )
    wall(
      (w + partitionDoor) / 4,
      h / 2,
      partitionZ,
      (w - partitionDoor) / 2,
      h,
      t,
    )
    wall(0, (h + doorH) / 2, partitionZ, partitionDoor, h - doorH, t, false)

    const roofMesh = this.boxMesh(w + 0.8, 0.6, d + 0.8, this.mat(roof))
    roofMesh.position.y = h + 0.2
    group.add(roofMesh)
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.2, 4),
      this.mat(roof),
    )
    top.rotation.y = Math.PI / 4
    top.position.y = h + 1.5
    top.castShadow = true
    group.add(top)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.8, d - 0.8),
      this.mat(0x6b5b4b),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = 0.02
    floor.userData.building = undefined
    group.add(floor)
    this.scene.add(group)
    const maxHp = 160
    const b: Building = {
      group,
      hp: maxHp,
      maxHp,
      color,
      wallMat,
      alive: true,
      w,
      d,
      h,
      meshes: group.children.filter((child) => child instanceof THREE.Mesh),
      colliders,
      doors: [door],
      light: interiorLight,
    }
    // The door panel lives inside its hinge, so register it by hand.
    doorPanel.userData.building = b
    doorPanel.userData.door = door
    b.meshes.push(doorPanel)
    b.meshes.forEach((mesh) => {
      mesh.userData.building = b
      this.solidTargets.push(mesh)
    })
    this.buildings.push(b)
  }

  /** Loads the Kenney city models once (GLB), cached. */
  private loadCityModels(): Promise<THREE.Group[] | null> {
    if (!this.cityModelsPromise) {
      this.cityModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const scenes = await Promise.all(
            CITY_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/city_commercial/' + name + '.glb',
              )
              return gltf.scene
            }),
          )
          return scenes
        } catch (err) {
          console.warn(
            'Modelos de ciudad no disponibles; se usan edificios procedurales.',
            err,
          )
          return null
        }
      })()
    }
    return this.cityModelsPromise
  }

  /** Skyscraper for the neon island: colliders first, GLB swapped in async. */
  private addCityBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    height: number,
    index: number,
  ) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const neon = CITY_NEON[index % CITY_NEON.length]
    const light = new THREE.PointLight(neon, 26, 20, 2)
    light.position.set(0, 2, 0)
    group.add(light)
    const b: Building = {
      group,
      hp: 300,
      maxHp: 300,
      color: neon,
      wallMat: null,
      alive: true,
      w,
      d,
      h: height,
      meshes: [],
      colliders: [
        {
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          height,
        },
      ],
      doors: [],
      light,
    }
    this.buildings.push(b)
    this.scene.add(group)
    void this.loadCityModels().then((models) => {
      if (!models || !b.alive || this.disposed) return
      this.applyCityModel(b, models[index % models.length], height, neon)
    })
  }

  /** Swaps the placeholder for a cloned, rotated, glowing GLB skyscraper. */
  private applyCityModel(
    b: Building,
    src: THREE.Group,
    height: number,
    neon: number,
  ) {
    const model = src.clone(true)
    // Neon is added as thin glowing strips on the local facades, BEFORE the
    // model is scaled/rotated, so they stick to the real geometry. The
    // building materials themselves stay untouched (Kenney colormap visible).
    const raw = new THREE.Box3().setFromObject(model)
    const rawSize = raw.getSize(new THREE.Vector3())
    const rawCenter = raw.getCenter(new THREE.Vector3())
    const neonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(neon).multiplyScalar(3),
    })
    const stripY = () => raw.min.y + rawSize.y * (0.2 + Math.random() * 0.6)
    const strip = (
      width: number,
      x: number,
      y: number,
      z: number,
      rotY = 0,
    ) => {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(width, rawSize.y * 0.012, 0.03),
        neonMat,
      )
      s.position.set(x, y, z)
      s.rotation.y = rotY
      model.add(s)
    }
    strip(rawSize.x * 0.5, rawCenter.x, stripY(), raw.max.z)
    strip(rawSize.x * 0.5, rawCenter.x, stripY(), raw.min.z)
    strip(
      rawSize.z * 0.5,
      raw.max.x,
      stripY(),
      rawCenter.z,
      Math.PI / 2,
    )

    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const scale = size.y > 0 ? height / size.y : 1
    model.scale.setScalar(scale)
    model.rotation.y = b.doors.length ? 0 : Math.random() * Math.PI * 2
    const box2 = new THREE.Box3().setFromObject(model)
    model.position.y -= box2.min.y
    model.position.x -= (box2.min.x + box2.max.x) / 2
    model.position.z -= (box2.min.z + box2.max.z) / 2
    b.group.add(model)

    const meshes: THREE.Mesh[] = []
    const mats: THREE.MeshStandardMaterial[] = []
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.castShadow = true
      o.receiveShadow = true
      meshes.push(o)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const sm = m as THREE.MeshStandardMaterial
        if (sm && 'color' in sm && !mats.includes(sm))
          mats.push(sm as THREE.MeshStandardMaterial)
      }
    })
    meshes.forEach((m) => {
      m.userData.building = b
      this.solidTargets.push(m)
    })
    b.meshes.push(...meshes)
    b.mats = mats

    // Real footprint from the rotated model's world AABB.
    b.group.updateMatrixWorld(true)
    const wb = new THREE.Box3().setFromObject(model)
    b.w = wb.max.x - wb.min.x
    b.d = wb.max.z - wb.min.z
    b.h = wb.max.y - wb.min.y
    b.group.position.x = (wb.min.x + wb.max.x) / 2
    b.group.position.z = (wb.min.z + wb.max.z) / 2
    b.colliders = [
      {
        minX: wb.min.x,
        maxX: wb.max.x,
        minZ: wb.min.z,
        maxZ: wb.max.z,
        height: wb.max.y,
      },
    ]
  }

  /** Loads the Kenney industrial models once (GLB), cached. */
  private loadIndustrialModels(): Promise<THREE.Group[] | null> {
    if (!this.industrialModelsPromise) {
      this.industrialModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const scenes = await Promise.all(
            INDUSTRIAL_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/city_industrial/' + name + '.glb',
              )
              return gltf.scene
            }),
          )
          return scenes
        } catch (err) {
          console.warn(
            'Modelos industriales no disponibles; se usan edificios procedurales.',
            err,
          )
          return null
        }
      })()
    }
    return this.industrialModelsPromise
  }

  /** Loads the industrial debris props (containers, tanks, chimneys). */
  private loadIndustrialProps(): Promise<THREE.Group[] | null> {
    if (!this.industrialPropsPromise) {
      this.industrialPropsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const scenes = await Promise.all(
            INDUSTRIAL_PROPS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/city_industrial/' + name + '.glb',
              )
              return gltf.scene
            }),
          )
          return scenes
        } catch (err) {
          console.warn('Escombros industriales no disponibles.', err)
          return null
        }
      })()
    }
    return this.industrialPropsPromise
  }

  /** Clones a GLB scene, scales it to the target height, rotates it randomly
   *  and seats it on the ground. The materials are left untouched. */
  private placeGlbModel(
    b: Building,
    src: THREE.Group,
    height: number,
  ): THREE.Group {
    const model = src.clone(true)
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const scale = size.y > 0 ? height / size.y : 1
    model.scale.setScalar(scale)
    // Collision layout and door hinge use the GLB's +Z facade.
    // Keep houses with doors aligned so the visible entrance stays walkable.
    model.rotation.y = b.doors.length > 0 ? 0 : Math.random() * Math.PI * 2
    const box2 = new THREE.Box3().setFromObject(model)
    model.position.y -= box2.min.y
    model.position.x -= (box2.min.x + box2.max.x) / 2
    model.position.z -= (box2.min.z + box2.max.z) / 2
    b.group.add(model)
    return model
  }

  /** Registers a placed GLB clone: shadows, bullet targets, damage mats,
   *  real Box3 colliders and footprint. */
  private registerGlbModel(b: Building, model: THREE.Group) {
    const meshes: THREE.Mesh[] = []
    const mats: THREE.MeshStandardMaterial[] = []
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.castShadow = true
      o.receiveShadow = true
      meshes.push(o)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const sm = m as THREE.MeshStandardMaterial
        if (sm && 'color' in sm && !mats.includes(sm))
          mats.push(sm as THREE.MeshStandardMaterial)
      }
    })
    meshes.forEach((m) => {
      m.userData.building = b
      this.solidTargets.push(m)
    })
    b.meshes.push(...meshes)
    b.mats = mats
    b.group.updateMatrixWorld(true)
    const wb = new THREE.Box3().setFromObject(model)
    b.w = wb.max.x - wb.min.x
    b.d = wb.max.z - wb.min.z
    b.h = wb.max.y - wb.min.y
    b.group.position.x = (wb.min.x + wb.max.x) / 2
    b.group.position.z = (wb.min.z + wb.max.z) / 2
    if (b.doors.length > 0) {
      const door = b.doors[0]
      const layout = suburbanCollisionLayout(
        b.group.position.x,
        b.group.position.z,
        b.w,
        b.d,
        b.h,
      )
      b.colliders = [...layout.walls, door.collider]
      Object.assign(door.collider, layout.door)
      door.hinge.position.set(layout.hingeX, 0, layout.hingeZ)
    } else {
      b.colliders = [
        {
          minX: wb.min.x,
          maxX: wb.max.x,
          minZ: wb.min.z,
          maxZ: wb.max.z,
          height: wb.max.y,
        },
      ]
    }
  }

  /** Register only tree trunks and rock bases; leaves stay non-solid. */
  private registerPropCollider(
    name: string,
    x: number,
    z: number,
    targetHeight: number,
  ) {
    const isTree = name.includes('tree')
    const isRock =
      name.includes('rock') || name.includes('stone') || name.includes('boulder')
    if (!isTree && !isRock) return
    const radius = isTree
      ? Math.max(0.38, targetHeight * 0.055)
      : Math.max(0.45, targetHeight * 0.28)
    this.propColliders.push({
      minX: x - radius,
      maxX: x + radius,
      minZ: z - radius,
      maxZ: z + radius,
      height: isTree ? targetHeight * 0.62 : targetHeight,
    })
  }

  /** Industrial factory/warehouse for Dunas Rojas: colliders first, then the
   *  GLB model is swapped in asynchronously. */
  private addIndustrialBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    height: number,
    index: number,
  ) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const light = new THREE.PointLight(0xffaa33, 12, 12, 2)
    light.position.set(0, 2, 0)
    group.add(light)
    const b: Building = {
      group,
      hp: 260,
      maxHp: 260,
      color: 0x8a5a33,
      wallMat: null,
      alive: true,
      w,
      d,
      h: height,
      meshes: [],
      colliders: [
        {
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          height,
        },
      ],
      doors: [],
      light,
    }
    this.buildings.push(b)
    this.scene.add(group)
    void this.loadIndustrialModels().then((models) => {
      if (!models || !b.alive || this.disposed) return
      const model = this.placeGlbModel(
        b,
        models[index % models.length],
        height,
      )
      this.registerGlbModel(b, model)
    })
  }

  /** Industrial debris (containers, tanks, chimneys) blocking movement. */
  private addIndustrialProp(x: number, z: number, index: number) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const b: Building = {
      group,
      hp: 80,
      maxHp: 80,
      color: 0x6b7280,
      wallMat: null,
      alive: true,
      w: 4,
      d: 4,
      h: 3,
      meshes: [],
      colliders: [
        { minX: x - 2, maxX: x + 2, minZ: z - 2, maxZ: z + 2, height: 3 },
      ],
      doors: [],
      light: new THREE.PointLight(0x000000, 0, 1, 2),
    }
    this.buildings.push(b)
    this.scene.add(group)
    void this.loadIndustrialProps().then((models) => {
      if (!models || !b.alive || this.disposed) return
      const model = this.placeGlbModel(
        b,
        models[index % models.length],
        4.5,
      )
      this.registerGlbModel(b, model)
    })
  }

  /** Loads the Kenney mini-forest models once (GLB), cached. */
  private loadForestModels(): Promise<ForestModel[] | null> {
    if (!this.forestModelsPromise) {
      this.forestModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const list = await Promise.all(
            FOREST_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/mini_forest/' + name + '.glb',
              )
              const scene = gltf.scene
              const box = new THREE.Box3().setFromObject(scene)
              return {
                name,
                scene,
                size: box.getSize(new THREE.Vector3()),
              }
            }),
          )
          return list
        } catch (err) {
          console.warn('Mini-forest no disponible.', err)
          return null
        }
      })()
    }
    return this.forestModelsPromise
  }

  /** Paints the tropical island with trees, plants, rocks and grass patches. */
  private scatterForest(isl: IslandDef, r: () => number) {
    void this.loadForestModels().then((models) => {
      if (!models || this.disposed) return
      const of = (...names: string[]) => {
        const pool = models.filter((m) => names.includes(m.name))
        return pool.length ? pool : models
      }
      const trees = of('tree', 'tree-high')
      const plants = of('plant', 'rocks-low', 'rocks-high', 'stones')
      const patches = of('patch-grass', 'patch-dirt')
      const add = (
        model: ForestModel,
        target: number,
        patch: boolean,
        x: number,
        z: number,
      ) => {
        const clone = model.scene.clone(true)
        const denom = patch
          ? Math.max(model.size.x, model.size.z)
          : model.size.y
        clone.scale.setScalar(denom > 0 ? target / denom : 1)
        clone.rotation.y = r() * Math.PI * 2
        clone.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.castShadow = true
            o.receiveShadow = true
          }
        })
        const box = new THREE.Box3().setFromObject(clone)
        clone.position.set(
          x - (box.min.x + box.max.x) / 2,
          this.groundHeight(x, z) - box.min.y + (patch ? 0.02 : 0),
          z - (box.min.z + box.max.z) / 2,
        )
        this.scene.add(clone)
        this.registerPropCollider(model.name, x, z, target)
      }
      for (let i = 0; i < 44; i++) {
        const p = this.freeSpot(isl, r, 1.2, 4)
        if (!p) continue
        if (i % 6 === 0) {
          add(patches[i % patches.length], 7 + r() * 5, true, p[0], p[1])
        } else if (i % 3 === 0) {
          add(plants[i % plants.length], 1.6 + r() * 1.8, false, p[0], p[1])
        } else {
          add(trees[i % trees.length], 7 + r() * 4.5, false, p[0], p[1])
        }
      }
    })
  }

  /** Loads the Kenney suburban houses once (GLB), cached. */
  private loadSuburbanModels(): Promise<THREE.Group[] | null> {
    if (!this.suburbanModelsPromise) {
      this.suburbanModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const scenes = await Promise.all(
            SUBURBAN_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/city_suburban/' + name + '.glb',
              )
              return gltf.scene
            }),
          )
          return scenes
        } catch (err) {
          console.warn(
            'Modelos suburbanos no disponibles; se usan casas procedurales.',
            err,
          )
          return null
        }
      })()
    }
    return this.suburbanModelsPromise
  }

  /** Suburban house for the central island: colliders first, GLB async. */
  private addSuburbanBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    height: number,
    index: number,
  ) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const layout = suburbanCollisionLayout(x, z, w, d, height)
    const doorPanel = this.boxMesh(
      layout.doorWidth - 0.1,
      layout.doorHeight * 0.94,
      0.1,
      this.mat(0x18232b),
    )
    const hinge = new THREE.Group()
    hinge.position.set(layout.hingeX, 0, layout.hingeZ)
    doorPanel.position.set(
      (layout.doorWidth - 0.1) / 2,
      (layout.doorHeight * 0.94) / 2,
      0,
    )
    hinge.add(doorPanel)
    group.add(hinge)
    const door: Door = {
      hinge,
      panel: doorPanel,
      collider: layout.door,
      hp: 50,
      open: false,
      swing: 0,
    }
    const b: Building = {
      group,
      hp: 220,
      maxHp: 220,
      color: 0x8a6b52,
      wallMat: null,
      alive: true,
      w,
      d,
      h: height,
      meshes: [doorPanel],
      colliders: [...layout.walls, door.collider],
      doors: [door],
      light: new THREE.PointLight(0x000000, 0, 1, 2),
    }
    doorPanel.userData.building = b
    doorPanel.userData.door = door
    this.solidTargets.push(doorPanel)
    this.buildings.push(b)
    this.scene.add(group)
    void this.loadSuburbanModels().then((models) => {
      if (!models || !b.alive || this.disposed) return
      const model = this.placeGlbModel(
        b,
        models[index % models.length],
        height,
      )
      this.registerGlbModel(b, model)
    })
  }

  /** Loads the Kenney platformer decorations once (GLB), cached. */
  private loadPlatformerModels(): Promise<ForestModel[] | null> {
    if (!this.platformerModelsPromise) {
      this.platformerModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const list = await Promise.all(
            PLATFORMER_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/platformer/' + name + '.glb',
              )
              const scene = gltf.scene
              const box = new THREE.Box3().setFromObject(scene)
              return {
                name,
                scene,
                size: box.getSize(new THREE.Vector3()),
              }
            }),
          )
          return list
        } catch (err) {
          console.warn('Decoraciones del platformer no disponibles.', err)
          return null
        }
      })()
    }
    return this.platformerModelsPromise
  }

  /** Scatters platformer trees, bushes, rocks, fences, crates and mounds. */
  private scatterPlatformer(isl: IslandDef, r: () => number) {
    const names = isl.id === 'snow' ? PLATFORMER_SNOW : PLATFORMER_TROPICAL
    void this.loadPlatformerModels().then((models) => {
      if (!models || this.disposed) return
      const pool = models.filter((m) => names.includes(m.name))
      if (!pool.length) return
      for (let i = 0; i < 30; i++) {
        const p = this.freeSpot(isl, r, 1.2, 4)
        if (!p) continue
        const model = pool[i % pool.length]
        const target = PLATFORMER_SCALE[model.name] ?? 2
        const clone = model.scene.clone(true)
        clone.scale.setScalar(model.size.y > 0 ? target / model.size.y : 1)
        clone.rotation.y = r() * Math.PI * 2
        clone.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.castShadow = true
            o.receiveShadow = true
          }
        })
        const box = new THREE.Box3().setFromObject(clone)
        clone.position.set(
          p[0] - (box.min.x + box.max.x) / 2,
          this.groundHeight(p[0], p[1]) - box.min.y,
          p[1] - (box.min.z + box.max.z) / 2,
        )
        this.scene.add(clone)
        this.registerPropCollider(model.name, p[0], p[1], target)
      }
    })
  }

  /** Loads the Kenney holiday decorations once (GLB), cached. */
  private loadHolidayModels(): Promise<ForestModel[] | null> {
    if (!this.holidayModelsPromise) {
      this.holidayModelsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const list = await Promise.all(
            HOLIDAY_MODELS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/holiday/' + name + '.glb',
              )
              const scene = gltf.scene
              const box = new THREE.Box3().setFromObject(scene)
              return {
                name,
                scene,
                size: box.getSize(new THREE.Vector3()),
              }
            }),
          )
          return list
        } catch (err) {
          console.warn('Decoraciones de invierno no disponibles.', err)
          return null
        }
      })()
    }
    return this.holidayModelsPromise
  }

  /** Winter village: pines, snowmen, lanterns, presents, reindeer and sleds. */
  private scatterHoliday(isl: IslandDef, r: () => number) {
    void this.loadHolidayModels().then((models) => {
      if (!models || this.disposed) return
      for (let i = 0; i < 40; i++) {
        const p = this.freeSpot(isl, r, 1.2, 4)
        if (!p) continue
        const model = models[i % models.length]
        const target = HOLIDAY_SCALE[model.name] ?? 2
        const patch = model.name.startsWith('snow-flat')
        const clone = model.scene.clone(true)
        const denom = patch
          ? Math.max(model.size.x, model.size.z)
          : model.size.y
        clone.scale.setScalar(denom > 0 ? target / denom : 1)
        clone.rotation.y = r() * Math.PI * 2
        clone.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.castShadow = true
            o.receiveShadow = true
          }
        })
        const box = new THREE.Box3().setFromObject(clone)
        clone.position.set(
          p[0] - (box.min.x + box.max.x) / 2,
          this.groundHeight(p[0], p[1]) - box.min.y + (patch ? 0.03 : 0),
          p[1] - (box.min.z + box.max.z) / 2,
        )
        this.scene.add(clone)
      }
    })
  }

  /** Loads the modular holiday-cabin parts once (GLB), cached. */
  private loadHolidayCabins(): Promise<Record<string, THREE.Group> | null> {
    if (!this.cabinPartsPromise) {
      this.cabinPartsPromise = (async () => {
        try {
          const { GLTFLoader } = await import(
            'three/examples/jsm/loaders/GLTFLoader.js'
          )
          const loader = new GLTFLoader()
          const entries = await Promise.all(
            CABIN_PARTS.map(async (name) => {
              const gltf = await loader.loadAsync(
                '/models/holiday/cabin/' + name + '.glb',
              )
              return [name, gltf.scene] as const
            }),
          )
          const parts: Record<string, THREE.Group> = {}
          for (const [name, scene] of entries) parts[name] = scene
          return parts
        } catch (err) {
          console.warn('Cabañas de invierno no disponibles.', err)
          return null
        }
      })()
    }
    return this.cabinPartsPromise
  }

  /** Assembles a 2×1-cell log cabin from the holiday kit parts. */
  private buildCabin(
    parts: Record<string, THREE.Group>,
    index: number,
  ): THREE.Group {
    const g = new THREE.Group()
    const put = (
      name: string,
      x: number,
      z: number,
      quarters: number,
      y = 0,
    ) => {
      const src = parts[name]
      if (!src) return
      const m = src.clone(true)
      m.position.set(x, y, z)
      m.rotation.y = (quarters * Math.PI) / 2
      g.add(m)
    }
    // Floor: two 1×1 wooden tiles.
    put('floor-wood-snow', -0.5, 0, 0)
    put('floor-wood-snow', 0.5, 0, 0)
    // Front (+z): doorway on the left cell, window on the right one.
    put('cabin-doorway', -0.5, 0, 0)
    put('cabin-window-a', 0.5, 0, 0)
    // Back (-z) and both ends.
    put('cabin-wall', -0.5, 0, 2)
    put('cabin-wall', 0.5, 0, 2)
    put('cabin-wall', -0.5, 0, 3)
    put('cabin-wall', 0.5, 0, 1)
    // Gable roof: two mirrored slopes + the ridge cap.
    const roofs = ['cabin-roof', 'cabin-roof-snow', 'cabin-roof-snow-chimney']
    const roof = roofs[index % roofs.length]
    put(roof, 0.5, 0, 0, 1)
    put(roof, -0.5, 0, 2, 1)
    put('cabin-roof-top', 0, 0, 0, 1 + 1.28)
    return g
  }

  /** Log cabin for the snow island, assembled from the modular kit. */
  private addCabinBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    height: number,
    index: number,
  ) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    const b: Building = {
      group,
      hp: 160,
      maxHp: 160,
      color: 0x8b5a2b,
      wallMat: null,
      alive: true,
      w,
      d,
      h: height,
      meshes: [],
      colliders: [
        {
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          height,
        },
      ],
      doors: [],
      light: new THREE.PointLight(0x000000, 0, 1, 2),
    }
    this.buildings.push(b)
    this.scene.add(group)
    void this.loadHolidayCabins().then((parts) => {
      if (this.disposed || !b.alive) return
      if (!parts) {
        // Graceful fallback: the walkable procedural cabin house.
        b.alive = false
        this.scene.remove(group)
        const idx = this.buildings.indexOf(b)
        if (idx >= 0) this.buildings.splice(idx, 1)
        this.addBuilding(x, z, w, d, 2, 0x8b5a2b, 0xf8fafc)
        return
      }
      const model = this.buildCabin(parts, index)
      model.scale.setScalar(2.3 + Math.random() * 0.4)
      model.rotation.y = Math.random() * Math.PI * 2
      b.group.add(model)
      this.registerGlbModel(b, model)
    })
  }

  private vehicleMat: THREE.MeshStandardMaterial | null = null
  private addVehicle(x: number, z: number, heading: number) {
    const g = new THREE.Group()
    const paint = (this.vehicleMat ??= pbr(
      paintedMetalSurface(this.opts.cosmetics?.vehicle ?? 0x4d5d2a),
      { metalness: 0.35 },
    ))
    const dark = this.mat(0x23272e)
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbfe6ff,
      transparent: true,
      opacity: 0.45,
      roughness: 0.05,
    })
    const part = (
      w: number,
      h: number,
      d: number,
      m: THREE.Material,
      px = 0,
      py = 0,
      pz = 0,
    ) => {
      const mesh = this.boxMesh(w, h, d, m)
      mesh.position.set(px, py, pz)
      g.add(mesh)
      return mesh
    }

    // Chassis, hood and bumpers (the vehicle faces +Z).
    part(1.9, 0.5, 3.8, paint, 0, 0.78)
    part(1.8, 0.28, 1.15, paint, 0, 1.05, 1.25) // hood
    part(1.95, 0.16, 0.18, dark, 0, 0.6, 1.98) // front bumper
    part(1.95, 0.16, 0.18, dark, 0, 0.6, -1.98) // rear bumper
    part(1.75, 0.1, 1.25, paint, 0, 2.28, -0.1) // cab roof

    // Cab: doors with handles and mirrors, rear wall, A-pillars, dashboard.
    for (const side of [-1, 1]) {
      part(0.07, 0.72, 1.15, paint, side * 0.94, 1.34, -0.1) // door
      part(0.05, 0.07, 0.2, dark, side * 0.98, 1.28, -0.42) // handle
      part(0.12, 0.12, 0.2, dark, side * 0.98, 1.5, 0.5) // mirror
      part(0.52, 0.1, 0.56, dark, side * 0.42, 0.95, -0.4) // seat cushion
      part(0.52, 0.55, 0.1, dark, side * 0.42, 1.3, -0.68) // backrest
    }
    part(1.8, 0.7, 0.09, paint, 0, 1.34, -0.72) // rear cab wall
    part(0.09, 0.34, 0.09, paint, -0.86, 1.34, 0.62) // A-pillars
    part(0.09, 0.34, 0.09, paint, 0.86, 1.34, 0.62)
    part(1.62, 0.12, 0.26, dark, 0, 1.16, 0.55) // dashboard

    // Windshield.
    const windshield = part(1.6, 0.52, 0.05, glassMat, 0, 1.72, 0.66)
    windshield.rotation.x = -0.12

    // Steering wheel and column.
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.035, 6, 12),
      dark,
    )
    wheel.position.set(-0.42, 1.38, 0.36)
    wheel.rotation.x = 0.2
    g.add(wheel)
    part(0.06, 0.06, 0.34, dark, -0.42, 1.2, 0.44)

    // Headlights.
    for (const side of [-1, 1]) {
      const light = new THREE.Mesh(
        this.unitBox,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(0xfff2b0).multiplyScalar(3),
        }),
      )
      light.scale.set(0.24, 0.14, 0.05)
      light.position.set(side * 0.6, 1.02, 1.96)
      g.add(light)
    }

    // Wheels (front pair steers).
    const wheels: THREE.Object3D[] = []
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16)
    for (const [wx, wz] of [
      [-0.88, 1.22],
      [0.88, 1.22],
      [-0.88, -1.22],
      [0.88, -1.22],
    ]) {
      const pivot = new THREE.Group()
      const wheelMesh = new THREE.Mesh(wheelGeo, this.mat(0x151515))
      wheelMesh.rotation.z = Math.PI / 2
      wheelMesh.castShadow = true
      pivot.add(wheelMesh)
      pivot.position.set(wx, 0.42, wz)
      g.add(pivot)
      wheels.push(pivot)
    }
    const seat = new THREE.Object3D()
    seat.position.set(-0.42, 0.35, -0.35)
    g.add(seat)
    g.position.set(x, 0, z)
    g.rotation.y = heading
    this.scene.add(g)
    g.traverse((object) => {
      if (object instanceof THREE.Mesh) this.solidTargets.push(object)
    })
    this.vehicles.push({ group: g, wheels, heading, speed: 0, seat })
    if (MODEL_URLS.jeep) void swapWithModel(g, MODEL_URLS.jeep, [seat])
  }

  private addMedkit(x: number, z: number) {
    const g = new THREE.Group()
    const box = this.boxMesh(0.7, 0.45, 0.5, this.mat(0xf1f5f9))
    const red = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xff2a2a).multiplyScalar(2.5),
    })
    const crossA = new THREE.Mesh(this.unitBox, red)
    crossA.scale.set(0.36, 0.1, 0.02)
    crossA.position.z = 0.26
    const crossB = crossA.clone()
    crossB.scale.set(0.1, 0.36, 0.02)
    const handle = this.boxMesh(0.3, 0.08, 0.08, this.mat(0x334155))
    handle.position.y = 0.27
    const kit = new THREE.Group()
    kit.add(box, crossA, crossB, handle)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.9, 24),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -0.85
    g.add(kit, ring)
    g.position.set(x, 0.9, z)
    this.scene.add(g)
    this.medkitPickups.push({ group: g, taken: false })
  }

  private addPickup(x: number, z: number, weapon: WeaponDef) {
    const g = new THREE.Group()
    const m = this.mat(weapon.color)
    const len = weapon.id === 'sniper' ? 1.4 : weapon.id === 'smg' ? 0.7 : 1
    const body = this.boxMesh(0.14, 0.2, len, m)
    const grip = this.boxMesh(0.1, 0.3, 0.14, m)
    grip.position.set(0, -0.2, -len * 0.2)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.9, 24),
      new THREE.MeshBasicMaterial({
        color: weapon.id === 'sniper' ? 0xffc107 : 0x5eead4,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -0.85
    const gun = new THREE.Group()
    gun.add(body, grip)
    g.add(gun, ring)
    g.position.set(x, 0.9, z)
    this.scene.add(g)
    this.pickups.push({ group: g, weapon, taken: false })
  }

  private addBot(
    x: number,
    z: number,
    island: IslandDef,
    def: CharacterDef,
    weapon: WeaponDef,
  ) {
    // Cycle the four Kenney skins so bots don't all look identical.
    const h = new Humanoid(def, weapon.color, this.bots.length % 4)
    h.root.position.set(x, this.groundHeight(x, z), z)
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.9, 0.7),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    hitbox.position.y = 0.95
    h.root.add(hitbox)
    this.scene.add(h.root)
    const bot: Bot = {
      h,
      hitbox,
      hp: 100,
      island,
      target: new THREE.Vector3(x, 0, z),
      lastSeen: new THREE.Vector3(x, 0, z),
      searchT: 0,
      sightT: Math.random() * 0.15,
      canSeePlayer: false,
      cooldown: 1 + Math.random() * 2,
      alive: true,
      deadTime: 0,
      weapon,
      name: def.name,
    }
    hitbox.userData.bot = bot
    this.bots.push(bot)
  }

  /** Hides the wounded hostage inside a snow-island house (walkable interior). */
  private placeHostage(r: () => number) {
    // Neon buildings are solid skyscrapers now, so the hideout stays on the
    // snow island, whose houses keep their walkable interiors with doors.
    const candidates = [ISLANDS[1]]
    const isl = candidates[Math.floor(r() * candidates.length)]
    const buildings = this.buildings.filter(
      (b) =>
        b.alive &&
        this.islandAt(b.group.position.x, b.group.position.z) === isl,
    )
    const h = new Humanoid(CHARACTERS[0], 0x333333, undefined, false)
    h.sit()
    let pos: THREE.Vector3
    if (buildings.length) {
      const b = buildings[Math.floor(r() * buildings.length)]
      // Cabins are solid, so the hostage sits right outside one of its walls.
      const offsets = [
        [b.w / 2 + 2, 0],
        [-b.w / 2 - 2, 0],
        [0, b.d / 2 + 2],
        [0, -b.d / 2 - 2],
      ]
      pos = new THREE.Vector3()
      let found = false
      for (const [ox, oz] of offsets) {
        const px = b.group.position.x + ox
        const pz = b.group.position.z + oz
        if (!this.collides(px, pz, 1)) {
          pos.set(px, 0, pz)
          found = true
          break
        }
      }
      if (!found) {
        const p = this.freeSpot(isl, r, 1.5, 12, false)
        pos = p
          ? new THREE.Vector3(p[0], 0, p[1])
          : new THREE.Vector3(b.group.position.x, 0, b.group.position.z)
      }
    } else {
      const p = this.freeSpot(isl, r, 1.5, 12, false)
      pos = p
        ? new THREE.Vector3(p[0], 0, p[1])
        : new THREE.Vector3(isl.center[0], 0, isl.center[1])
    }
    h.root.position.copy(pos)
    h.root.rotation.y = Math.random() * Math.PI * 2
    this.scene.add(h.root)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.3, 32),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.set(pos.x, 0.05, pos.z)
    this.scene.add(ring)
    this.hostage = { h, pos, island: isl, rescued: false }
  }

  // ---------- loop ----------
  private resize = () => {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    this.renderer.setSize(w, h)
    this.composer.setPixelRatio(this.renderer.getPixelRatio())
    this.composer.setSize(w, h)
    // Bloom at half resolution is visually identical and much cheaper.
    this.bloom.resolution.set(w / 2, h / 2)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private loop = () => {
    if (this.disposed) return
    this.raf = requestAnimationFrame(this.loop)
    this.timer.update()
    const frameDelta = this.timer.getDelta()
    const dt = Math.min(0.05, frameDelta)
    if (this.opts.training) this.updateTrainingFps(dt)
    this.update(dt)
    if (this.opts.debugFps) this.renderer.info.reset()
    this.composer.render(dt)
    if (this.opts.debugFps) this.updateDebugDiagnostics(frameDelta * 1000)
  }

  private updateTrainingFps(dt: number) {
    this.trainingFpsTime += dt
    this.trainingFrames++
    if (this.trainingFpsTime < 1) return
    this.opts.onDiagnostic?.({
      type: 'fps',
      data: { fps: Math.round(this.trainingFrames / this.trainingFpsTime) },
    })
    this.trainingFpsTime = 0
    this.trainingFrames = 0
  }

  private updateDebugDiagnostics(frameMs: number) {
    this.debugFrameMs.push(frameMs)
    this.debugWindowMs += frameMs
    if (this.debugWindowMs < 5000) return

    const sortedFrameMs = [...this.debugFrameMs].sort((a, b) => a - b)
    const frameMsMean =
      this.debugWindowMs / Math.max(1, this.debugFrameMs.length)
    const frameMsP95 = sortedFrameMs[
      Math.min(sortedFrameMs.length - 1, Math.ceil(sortedFrameMs.length * 0.95) - 1)
    ] ?? 0

    this.opts.onDiagnostic?.({
      type: 'fps',
      data: {
        fps: Math.round((this.debugFrameMs.length * 1000) / this.debugWindowMs),
        frameMsMean: Number(frameMsMean.toFixed(1)),
        frameMsP95: Number(frameMsP95.toFixed(1)),
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        textureCount: this.renderer.info.memory.textures,
        textureMemoryMiB: Number(
          (this.approximateVisibleTextureBytes() / 1024 / 1024).toFixed(1),
        ),
        activeBots: this.bots.filter((bot) => bot.alive).length,
        visionRaycasts: this.debugVisionRaycasts,
      },
    })

    this.debugFrameMs = []
    this.debugWindowMs = 0
    this.debugVisionRaycasts = 0
  }

  private approximateVisibleTextureBytes() {
    const textures = new Set<THREE.Texture>()
    const collectMaterialTextures = (material: THREE.Material) => {
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) textures.add(value)
    }

    this.scene.traverse((object) => {
      const material = (object as THREE.Mesh).material
      if (Array.isArray(material)) material.forEach(collectMaterialTextures)
      else if (material) collectMaterialTextures(material)
    })
    if (this.scene.background instanceof THREE.Texture)
      textures.add(this.scene.background)
    if (this.scene.environment) textures.add(this.scene.environment)

    let bytes = 0
    for (const texture of textures) {
      const images = Array.isArray(texture.image)
        ? texture.image
        : texture.image
          ? [texture.image]
          : []
      const bytesPerPixel =
        texture.type === THREE.FloatType
          ? 16
          : texture.type === THREE.HalfFloatType
            ? 8
            : 4
      const mipFactor = texture.generateMipmaps ? 4 / 3 : 1
      for (const image of images) {
        const width = image?.width ?? image?.videoWidth ?? 0
        const height = image?.height ?? image?.videoHeight ?? 0
        bytes += width * height * bytesPerPixel * mipFactor
      }
    }
    return bytes
  }

  private update(dt: number) {
    const inp = this.input
    if (inp.weapon1) this.switchWeapon(0)
    if (inp.weapon2) this.switchWeapon(1)
    inp.weapon1 = inp.weapon2 = false
    if (inp.prone) {
      inp.prone = false
      this.prone = !this.prone
      if (this.prone) {
        this.crouching = false
        this.player.crouching = false
      }
    }
    if (inp.crouch) {
      inp.crouch = false
      this.crouching = !this.crouching
      if (this.crouching) this.prone = false
      this.player.crouching = this.crouching
    }
    if (this.ambienceTimer <= 0) {
      this.playSound('ambience')
      this.ambienceTimer = 4
    }
    this.ambienceTimer -= dt
    const lookScale = inp.aim ? 0.55 : 1
    this.yaw -= inp.lookDX * 0.0042 * lookScale
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + inp.lookDY * 0.0032 * lookScale,
      -0.6,
      0.85,
    )
    inp.lookDX = inp.lookDY = 0

    if (!this.over) {
      this.updateAimAssist(dt)
      if (!this.vehicle) {
        // Walk-up auto-open so the doorway is never a surprise wall.
        const nearDoor = this.nearestClosedDoor(1.4)
        if (nearDoor) this.openDoor(nearDoor.b, nearDoor.d)
      }
      if (inp.interact) {
        inp.interact = false
        const door = this.nearestClosedDoor(3.2)
        if (door) this.openDoor(door.b, door.d)
        else this.toggleVehicle()
      }
      if (this.vehicle) this.updateVehicle(dt)
      else this.updatePlayer(dt)
      this.updateShooting(dt)
      this.updateHealing(dt)
      this.updateRescue(dt)
    } else {
      this.player.update(dt, 0)
    }
    this.updateBots(dt)
    if (this.hostage && !this.hostage.rescued) this.hostage.h.update(dt, 0)
    this.updateEffects(dt)
    this.updateDoors(dt)
    this.lightTimer -= dt
    if (this.lightTimer <= 0) {
      this.lightTimer = 0.25
      this.updateInteriorLights()
    }
    this.updateBiome(dt)
    this.updateCamera(dt)

    this.hudTimer -= dt
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1
      this.emitHud()
    }
  }

  private updatePlayer(dt: number) {
    const inp = this.input
    const f = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw))
    const r = new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw))
    const move = f.multiplyScalar(inp.moveY).add(r.multiplyScalar(inp.moveX))
    const mag = Math.min(1, move.length())
    const running = inp.run && !inp.aim && mag > 0.3
    const speed =
      (running ? 8.5 : inp.aim ? 3 : 5) *
      this.character.speed *
      mag *
      (this.healT > 0 ? 0.5 : 1) *
      (this.prone ? 0.35 : this.crouching ? 0.5 : 1)
    if (mag > 0.05) {
      move.normalize()
      const nx = this.pos.x + move.x * speed * dt
      const nz = this.pos.z + move.z * speed * dt
      if (
        this.onLand(nx, this.pos.z) &&
        !this.collides(nx, this.pos.z, 0.35, this.pos.y)
      )
        this.pos.x = nx
      if (
        this.onLand(this.pos.x, nz) &&
        !this.collides(this.pos.x, nz, 0.35, this.pos.y)
      )
        this.pos.z = nz
    }
    if (inp.jump && this.grounded && !this.prone) {
      this.vy = 8
      this.grounded = false
    }
    inp.jump = false
    const ground = this.groundHeight(this.pos.x, this.pos.z)
    if (this.grounded) {
      // Snap to the terrain so the player climbs hills.
      this.pos.y = ground
    } else {
      this.vy -= GRAVITY * dt
      this.pos.y += this.vy * dt
      if (this.pos.y <= ground) {
        this.pos.y = ground
        this.vy = 0
        this.grounded = true
      }
    }

    // Face camera direction while aiming/firing (TPS shooter), otherwise face movement.
    let targetYaw = this.player.root.rotation.y
    if (inp.aim || inp.fire) targetYaw = this.yaw
    else if (mag > 0.05) targetYaw = Math.atan2(move.x, move.z)
    this.player.root.rotation.y = lerpAngle(
      this.player.root.rotation.y,
      targetYaw,
      Math.min(1, dt * 14),
    )
    this.player.root.position.copy(this.pos)
    this.player.aiming = inp.aim || inp.fire
    this.player.state = this.prone
      ? 'prone'
      : mag > 0.05
        ? running
          ? 'run'
          : 'walk'
        : 'idle'
    this.player.update(dt, mag)
    if (mag > 0.05) {
      this.stepTimer -= dt
      if (this.stepTimer <= 0) {
        this.playSound('step')
        this.stepTimer = running ? 0.34 : 0.52
      }
    } else this.stepTimer = 0

    // Auto-loot weapons on the floor.
    for (const p of this.pickups) {
      if (p.taken) continue
      if (
        p.group.position.distanceTo(
          new THREE.Vector3(this.pos.x, 0.9, this.pos.z),
        ) < 1.6
      ) {
        p.taken = true
        this.scene.remove(p.group)
        // First free slot; when both are taken the new gun replaces the one
        // in hand, so the pickup is never lost.
        const freeSlot = this.weapons.findIndex((w) => w === null)
        const slot = freeSlot >= 0 ? freeSlot : this.activeWeapon
        this.weapons[slot] = p.weapon
        this.ammoBySlot[slot] = p.weapon.mag
        this.activeWeapon = slot
        this.reloadT = 0
        this.player.setGunProfile(p.weapon.id)
        if (!this.opts.cosmetics?.gun) this.player.setGunColor(p.weapon.color)
        this.player.setWeaponSkin(
          this.opts.cosmetics?.weaponSkins?.[p.weapon.id] ?? 'morles-void',
        )
        this.playSound('pickup')
        this.opts.onEvent?.({
          type: 'pickup',
          text: `Recogiste ${p.weapon.name} (espacio ${slot + 1})`,
        })
      }
    }
    for (const m of this.medkitPickups) {
      if (m.taken || this.medkits >= MEDKIT.max) continue
      if (
        m.group.position.distanceTo(
          new THREE.Vector3(this.pos.x, 0.9, this.pos.z),
        ) < 1.6
      ) {
        m.taken = true
        this.scene.remove(m.group)
        this.medkits++
        this.playSound('pickup')
        this.opts.onEvent?.({
          type: 'pickup',
          text: `Botiquín recogido (${this.medkits}/${MEDKIT.max})`,
        })
      }
    }
  }

  /** Medkits take a moment to apply (you move at half speed); shooting cancels them. */
  private updateHealing(dt: number) {
    const inp = this.input
    if (inp.heal) {
      inp.heal = false
      if (this.healT > 0) this.healT = 0
      else if (this.medkits > 0 && this.hp < 100)
        this.healT = this.healDuration()
      else if (this.medkits === 0)
        this.opts.onEvent?.({ type: 'heal', text: 'No tienes botiquines' })
      else
        this.opts.onEvent?.({
          type: 'heal',
          text: 'Ya tienes la vida al máximo',
        })
    }
    if (this.healT <= 0) return
    if (inp.fire && !this.vehicle) {
      this.healT = 0
      return
    }
    this.healT -= dt
    if (this.healT <= 0) {
      this.healT = 0
      this.medkits--
      this.hp = Math.min(100, this.hp + MEDKIT.heal)
      this.opts.onEvent?.({ type: 'heal', text: `+${MEDKIT.heal} de vida` })
    }
  }

  private healDuration() {
    return MEDKIT.useTime
  }

  /** Hold the action key near the hostage for 3s to win the rescue. */
  private updateRescue(dt: number) {
    const h = this.hostage
    if (!h || h.rescued) return
    const near =
      !this.vehicle &&
      Math.hypot(h.pos.x - this.pos.x, h.pos.z - this.pos.z) < 2.6
    if (near && this.input.interactHeld) {
      this.rescueTimer += dt
      if (this.rescueTimer >= 3) {
        this.rescueTimer = 3
        h.rescued = true
        this.over = 'win'
        this.opts.onEvent?.({
          type: 'rescue',
          text: 'Misión cumplida: rehén extraído',
        })
      }
    } else if (!near) {
      this.rescueTimer = 0
    } else {
      this.rescueTimer = Math.max(0, this.rescueTimer - dt * 2)
    }
  }

  /** Closed door nearest to the player, within maxDist; null when none. */
  private nearestClosedDoor(maxDist: number) {
    let best: { b: Building; d: Door } | null = null
    let bd = maxDist
    for (const b of this.buildings) {
      if (!b.alive) continue
      for (const d of b.doors) {
        if (d.open) continue
        const dist = Math.hypot(
          b.group.position.x + d.hinge.position.x - this.pos.x,
          b.group.position.z + d.hinge.position.z - this.pos.z,
        )
        if (dist < bd) {
          bd = dist
          best = { b, d }
        }
      }
    }
    return best
  }

  /** Opens a door: its collider is deactivated and dropped so the doorway
   * is free at once; the panel then swings inward. */
  private openDoor(b: Building, d: Door) {
    if (d.open) return
    d.open = true
    // Deactivate the collider defensively (height -1 is never hit) and
    // remove it from the building's list.
    d.collider.height = -1
    b.colliders = b.colliders.filter((c) => c !== d.collider)
  }

  private updateDoors(dt: number) {
    for (const b of this.buildings) {
      for (const d of b.doors) {
        if (!d.open || d.swing >= 1) continue
        d.swing = Math.min(1, d.swing + dt * 3.5)
        d.hinge.rotation.y = d.swing * 1.9
      }
    }
  }

  /** Only buildings near the player need their interior light enabled. */
  private updateInteriorLights() {
    for (const b of this.buildings) {
      if (!b.alive) {
        b.light.visible = false
        continue
      }
      const dx = b.group.position.x - this.pos.x
      const dz = b.group.position.z - this.pos.z
      b.light.visible = dx * dx + dz * dz < 1600
    }
  }

  /** Bot under the crosshair for aim assist, or null. */
  private aimAssistTarget(maxAng = AIM_ASSIST_ANGLE) {
    const cam = this.camera.position
    const fwd = this.camera.getWorldDirection(new THREE.Vector3())
    let best: Bot | null = null
    let bestAng = maxAng
    for (const b of this.bots) {
      if (!b.alive) continue
      const chest = b.h.root.position.clone()
      chest.y += 1.15
      const to = chest.sub(cam)
      const dist = to.length()
      if (dist > AIM_ASSIST_DISTANCE) continue
      to.normalize()
      const ang = Math.acos(THREE.MathUtils.clamp(fwd.dot(to), -1, 1))
      if (ang > bestAng) continue
      // Skip bots hidden behind walls or buildings.
      this.raycaster.set(cam, to)
      this.raycaster.far = dist - 0.4
      if (this.raycaster.intersectObjects(this.solidTargets, false)[0])
        continue
      bestAng = ang
      best = b
    }
    return best
  }

  /** Free Fire style aim assist: while aiming, the camera drifts softly to
   * the locked bot's chest. The bullet ray itself is redirected in
   * updateShooting so shots connect even if the cannon lags behind. */
  private updateAimAssist(dt: number) {
    if (this.vehicle || !this.input.aim) return
    const target = this.aimAssistTarget()
    if (!target) return
    const cam = this.camera.position
    const dir = target.h.root.position
      .clone()
      .add(new THREE.Vector3(0, 1.15, 0))
      .sub(cam)
      .normalize()
    const targetYaw = Math.atan2(dir.x, dir.z)
    const targetPitch = THREE.MathUtils.clamp(-Math.asin(dir.y), -0.6, 0.85)
    const k = Math.min(1, dt * 9) * 0.55
    this.yaw = lerpAngle(this.yaw, targetYaw, k)
    this.pitch += (targetPitch - this.pitch) * k
  }

  private nearestVehicle() {
    let best: Vehicle | null = null
    let bd = 4
    for (const v of this.vehicles) {
      const d = v.group.position.distanceTo(
        new THREE.Vector3(this.pos.x, 0, this.pos.z),
      )
      if (d < bd) {
        bd = d
        best = v
      }
    }
    return best
  }

  private toggleVehicle() {
    if (this.vehicle) {
      const v = this.vehicle
      const side = new THREE.Vector3(
        -Math.cos(v.heading),
        0,
        Math.sin(v.heading),
      ).multiplyScalar(-2.4)
      const out = v.group.position.clone().add(side)
      if (!this.onLand(out.x, out.z) || this.collides(out.x, out.z, 0.4))
        out.copy(v.group.position).add(side.negate())
      v.seat.remove(this.player.root)
      this.scene.add(this.player.root)
      this.player.root.rotation.set(0, v.heading, 0)
      this.pos.set(out.x, 0, out.z)
      this.player.root.position.copy(this.pos)
      this.player.state = 'idle'
      v.speed = 0
      engineStop()
      this.vehicle = null
      return
    }
    const v = this.nearestVehicle()
    if (!v) return
    this.vehicle = v
    this.scene.remove(this.player.root)
    v.seat.add(this.player.root)
    this.player.root.position.set(0, 0, 0)
    this.player.root.rotation.set(0, 0, 0)
    this.player.state = 'drive'
    this.yaw = v.heading
    engineStart()
  }

  private updateVehicle(dt: number) {
    const v = this.vehicle!
    const inp = this.input
    const throttle = inp.moveY
    const maxSpeed = inp.run ? 26 : 18
    v.speed += throttle * (throttle * v.speed < 0 ? 30 : 12) * dt
    v.speed -= v.speed * 0.9 * dt
    v.speed = THREE.MathUtils.clamp(v.speed, -8, maxSpeed)
    const steer = -inp.moveX
    v.heading +=
      steer * 1.8 * dt * Math.sign(v.speed) * Math.min(1, Math.abs(v.speed) / 4)
    const fwd = new THREE.Vector3(Math.sin(v.heading), 0, Math.cos(v.heading))
    const next = v.group.position.clone().addScaledVector(fwd, v.speed * dt)
    const probe = v.group.position
      .clone()
      .addScaledVector(fwd, Math.sign(v.speed) * 2.2 + v.speed * dt)
    if (
      !this.onLand(probe.x, probe.z) ||
      this.collides(probe.x, probe.z, 1.1)
    ) {
      if (Math.abs(v.speed) > 10)
        this.opts.onEvent?.({ type: 'damage', text: '¡Choque!' })
      v.speed *= -0.25
    } else {
      next.y = this.groundHeight(next.x, next.z)
      v.group.position.copy(next)
    }
    v.group.rotation.y = v.heading
    v.wheels.forEach((w, i) => {
      w.children[0].rotation.x += v.speed * dt * 2
      if (i < 2) w.rotation.y = steer * 0.45
    })
    this.pos.set(
      v.group.position.x,
      this.groundHeight(v.group.position.x, v.group.position.z),
      v.group.position.z,
    )
    this.player.update(dt, 0)
    engineUpdate(Math.abs(v.speed) / 26)

    // Ram enemies.
    if (Math.abs(v.speed) > 7) {
      for (const b of this.bots) {
        if (b.alive && b.h.root.position.distanceTo(v.group.position) < 2.4)
          this.damageBot(b, 100, v.group.position)
      }
    }
  }

  private updateShooting(dt: number) {
    this.fireCd -= dt
    if (this.reloadT > 0) {
      this.reloadT -= dt
      if (this.reloadT <= 0) {
        this.ammo = this.weapon.mag
        this.playSound('reload')
      }
      return
    }
    if (!this.input.fire || this.fireCd > 0 || this.vehicle) return
    if (this.ammo <= 0) {
      this.reloadT = 1.6
      this.playSound('reload')
      return
    }
    this.fireCd = 1 / this.weapon.fireRate
    this.ammo--
    if (this.ammo === 0) {
      this.reloadT = 1.6
      this.playSound('reload')
    }

    this.player.recoil(this.weapon.recoil)
    this.playSound('shot', this.weapon.id)
    this.camKick += this.weapon.recoil * 0.025
    this.pitch = Math.max(-0.6, this.pitch - this.weapon.recoil * 0.012)

    const muzzle = this.player.muzzle.getWorldPosition(new THREE.Vector3())
    this.flash.position.copy(muzzle)
    this.flash.visible = true
    this.flash.userData.t = 0.05

    const pellets = this.weapon.id === 'shotgun' ? 6 : 1
    const weapon = this.weapon
    const camDir = this.camera.getWorldDirection(new THREE.Vector3())
    const origin = muzzle.clone()
    const spread =
      this.weapon.spread *
      (this.input.aim ? 0.4 : 1) *
      (this.player.state === 'run' ? 2 : 1)
    const targets: THREE.Object3D[] = [...this.solidTargets]
    if (this.trainingTarget) targets.push(this.trainingTarget.mesh)
    this.bots.forEach((b) => b.alive && targets.push(b.hitbox))
    // Free Fire style auto-aim: bullets snap to the nearest bot's chest
    // whenever the crosshair is near one — aiming or not (the cone is wider
    // when hip-firing).
    const assist = this.aimAssistTarget(
      this.input.aim ? AIM_ASSIST_ANGLE : AIM_ASSIST_ANGLE * 2,
    )
    const damagePerPellet = projectileDamage(this.weapon.damage, pellets)
    const diagnostic: ShotDiagnostic | null = this.opts.training
      ? {
          weapon: this.weapon.id,
          aimed: this.input.aim,
          distance: 0,
          damage: 0,
          pelletCount: pellets,
          hits: 0,
          fireRate: weapon.fireRate,
          spread: weapon.spread,
          recoil: weapon.recoil,
          range: weapon.range,
          impacts: [],
        }
      : null

    for (let p = 0; p < pellets; p++) {
      const shotDir = assist
        ? assist.h.root.position
            .clone()
            .add(new THREE.Vector3(0, 1.15, 0))
            .sub(origin)
            .normalize()
        : camDir.clone()
      // Locked assist keeps the pellets tight so they all land on the chest.
      const effectiveSpread = assist ? spread * 0.15 : spread
      const dir = shotDir
        .add(
          new THREE.Vector3(
            spreadOffset(Math.random(), effectiveSpread),
            spreadOffset(Math.random(), effectiveSpread),
            spreadOffset(Math.random(), effectiveSpread),
          ),
        )
        .normalize()
      this.raycaster.set(origin, dir)
      this.raycaster.far = this.weapon.range
      const hit = this.raycaster.intersectObjects(targets, false)[0]
      const end = hit
        ? hit.point
        : origin.clone().addScaledVector(dir, this.weapon.range)
      this.addTracer(muzzle, end, 0xffe066)
      const hitDistance = hit ? hit.distance : this.weapon.range
      let targetType = 'miss'
      if (diagnostic) {
        diagnostic.impacts.push({
          x: end.x,
          y: end.y,
          z: end.z,
          distance: Number(hitDistance.toFixed(2)),
          damage: 0,
          target: targetType,
        })
      }
      if (!hit) continue
      this.playSound('hit')
      let impactDamage = 0
      const bot = hit.object.userData.bot as Bot | undefined
      const door = hit.object.userData.door as Door | undefined
      const building = hit.object.userData.building as Building | undefined
      if (bot) {
        const headshot = hit.point.y - bot.h.root.position.y > 1.5
        const damage = damagePerPellet * (headshot ? 1.8 : 1)
        impactDamage = damage
        this.damageBot(
          bot,
          damage,
          this.pos,
        )
        targetType = 'bot'
        this.spawnSparks(hit.point, 0xff3030, 6)
        this.opts.onEvent?.({
          type: 'hit',
          text: headshot ? 'headshot' : undefined,
        })
      } else if (door && building) {
        targetType = 'door'
        impactDamage = damagePerPellet
        this.spawnSparks(hit.point, 0x8b5a2b, 5)
        door.hp -= damagePerPellet
        if (door.hp <= 0) this.openDoor(building, door)
      } else if (building) {
        targetType = 'building'
        impactDamage = damagePerPellet
        this.spawnSparks(hit.point, 0xcccccc, 4)
        this.damageBuilding(building, damagePerPellet)
      } else if (hit.object.userData.trainingObstacle) {
        targetType = String(hit.object.userData.trainingObstacle)
      } else if (hit.object.userData.trainingTarget && this.trainingTarget) {
        targetType = 'target'
        this.trainingTarget.hp = Math.max(
          0,
          this.trainingTarget.hp - damagePerPellet,
        )
        impactDamage = damagePerPellet
        const ratio = this.trainingTarget.hp / this.trainingTarget.maxHp
        ;(this.trainingTarget.mesh.material as THREE.MeshStandardMaterial).color.setHSL(
          ratio * 0.32,
          0.8,
          0.48,
        )
        this.spawnSparks(hit.point, 0x4ade80, 6)
      }
      if (diagnostic) {
        diagnostic.hits++
        diagnostic.damage += impactDamage
        const impact = diagnostic.impacts[diagnostic.impacts.length - 1]
        if (impact) {
          impact.damage = impactDamage
          impact.target = targetType
        }
      }
    }
    if (diagnostic) {
      const hitDistances = diagnostic.impacts
        .filter((impact) => impact.target !== 'miss')
        .map((impact) => impact.distance)
      diagnostic.distance = Number(
        (hitDistances.length
          ? hitDistances.reduce((total, value) => total + value, 0) /
            hitDistances.length
          : this.weapon.range
        ).toFixed(2),
      )
      if (this.trainingTarget) diagnostic.targetHp = this.trainingTarget.hp
      this.opts.onDiagnostic?.({ type: 'shot', data: diagnostic })
    }
  }

  private damageBot(bot: Bot, dmg: number, from: THREE.Vector3) {
    if (!bot.alive) return
    bot.hp -= dmg
    // Which side the shot came from, in the bot's local frame, drives the flinch direction.
    const local = bot.h.root.worldToLocal(from.clone())
    bot.h.hit(local.x > 0)
    bot.cooldown = Math.max(bot.cooldown, 0.35)
    if (bot.hp <= 0) {
      bot.alive = false
      bot.h.die()
      // Half the bots drop a medkit when eliminated.
      if (Math.random() < 0.5)
        this.addMedkit(bot.h.root.position.x + 0.8, bot.h.root.position.z)
      this.kills++
      this.opts.onEvent?.({ type: 'kill', text: `Eliminaste a ${bot.name}` })
    }
  }

  private damageBuilding(b: Building, dmg: number) {
    b.hp -= dmg
    const ratio = Math.max(0, b.hp / b.maxHp)
    if (b.wallMat) b.wallMat.color.setScalar(0.45 + ratio * 0.55)
    if (b.mats)
      for (const m of b.mats) m.color.setScalar(0.45 + ratio * 0.55)
    if (b.hp > 0) return
    b.alive = false
    this.scene.remove(b.group)
    this.solidTargets = this.solidTargets.filter(
      (target) => !b.meshes.includes(target as THREE.Mesh),
    )
    const rubble = this.boxMesh(
      b.w * 0.9,
      0.6,
      b.d * 0.9,
      this.propMaterials().rock,
    )
    rubble.position.set(b.group.position.x, 0.3, b.group.position.z)
    this.scene.add(rubble)
    const chunks = Math.min(22, 8 + Math.round(b.h))
    const m = this.mat(b.color)
    for (let i = 0; i < chunks; i++) {
      const s = 0.6 + Math.random() * 1.4
      const mesh = this.boxMesh(s, s, s, m)
      mesh.position.set(
        b.group.position.x + (Math.random() - 0.5) * b.w,
        Math.random() * b.h,
        b.group.position.z + (Math.random() - 0.5) * b.d,
      )
      this.scene.add(mesh)
      this.debris.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          4 + Math.random() * 8,
          (Math.random() - 0.5) * 12,
        ),
        spin: new THREE.Vector3(
          Math.random() * 6,
          Math.random() * 6,
          Math.random() * 6,
        ),
        life: 5 + Math.random() * 2,
      })
    }
    this.spawnSparks(
      new THREE.Vector3(b.group.position.x, 2, b.group.position.z),
      0x9ca3af,
      20,
    )
    this.opts.onEvent?.({ type: 'destroy', text: 'Edificio destruido' })
  }

  private updateBots(dt: number) {
    const playerPos = this.vehicle ? this.vehicle.group.position : this.pos
    for (const b of this.bots) {
      const root = b.h.root
      if (!b.alive) {
        b.deadTime += dt
        b.h.update(dt, 0)
        if (b.deadTime > 8 && root.parent) this.scene.remove(root)
        continue
      }
      const toPlayer = playerPos.clone().sub(root.position)
      toPlayer.y = 0
      const dist = toPlayer.length()
      b.sightT -= dt
      if (dist >= 38 || dist < 0.1) b.canSeePlayer = false
      else if (b.sightT <= 0) {
        b.sightT = 0.15 + Math.random() * 0.1
        const eye = root.position.clone().add(new THREE.Vector3(0, 1.25, 0))
        const aimPoint = playerPos.clone().add(new THREE.Vector3(0, 1.15, 0))
        const sight = aimPoint.clone().sub(eye)
        this.raycaster.set(eye, sight.clone().normalize())
        this.raycaster.far = sight.length()
        if (this.opts.debugFps) this.debugVisionRaycasts++
        const blocked = this.raycaster.intersectObjects(
          this.solidTargets,
          false,
        )[0]
        b.canSeePlayer = !blocked || blocked.distance >= sight.length() - 0.6
        if (this.opts.training)
          this.opts.onDiagnostic?.({
            type: 'bot',
            data: {
              weapon: b.weapon.id,
              distance: Number(dist.toFixed(2)),
              visible: b.canSeePlayer,
              searching: !b.canSeePlayer && b.searchT > 0,
              blocked: !b.canSeePlayer,
              hitChance: Number(
                botAccuracy(b.weapon.spread, dist, b.weapon.range).toFixed(3),
              ),
              hit: false,
              damage: 0,
            },
          })
      }
      const seesPlayer = b.canSeePlayer
      const engaged = !this.over && dist < 38 && seesPlayer
      let moveDir = new THREE.Vector3()
      let running = false
      if (engaged) {
        b.lastSeen.copy(playerPos)
        b.searchT = 4
        const desired = THREE.MathUtils.clamp(b.weapon.range * 0.35, 7, 20)
        if (dist > desired + 3) moveDir = toPlayer.clone().normalize()
        else if (dist < desired - 4)
          moveDir = toPlayer.clone().normalize().negate()
        else
          moveDir = new THREE.Vector3(-toPlayer.z, 0, toPlayer.x)
            .normalize()
            .multiplyScalar(
              Math.sin(performance.now() / 900 + root.id) > 0 ? 1 : -1,
            )
        running = dist > 24
        root.rotation.y = lerpAngle(
          root.rotation.y,
          Math.atan2(toPlayer.x, toPlayer.z),
          Math.min(1, dt * 8),
        )
        b.h.aiming = true
        b.cooldown -= dt
      if (b.cooldown <= 0 && isWithinWeaponRange(dist, b.weapon.range)) {
          b.cooldown = 1 / b.weapon.fireRate + 0.6 + Math.random() * 1.2
          this.botShoot(b, playerPos, dist)
        }
      } else {
        b.h.aiming = false
        b.searchT = Math.max(0, b.searchT - dt)
        const searchTarget = !this.over && b.searchT > 0
        const toT = (searchTarget ? b.lastSeen : b.target)
          .clone()
          .sub(root.position)
        toT.y = 0
        if (searchTarget && toT.length() < 2) {
          b.searchT = 0
          b.target.copy(root.position)
        } else if (toT.length() < 1.5) {
          const hostage = this.hostage
          if (
            hostage &&
            !hostage.rescued &&
            b.island === hostage.island &&
            Math.random() < 0.6
          ) {
            // Guards patrol around the hostage's hideout.
            const a = Math.random() * Math.PI * 2
            const d = 6 + Math.random() * 26
            b.target.set(
              hostage.pos.x + Math.cos(a) * d,
              0,
              hostage.pos.z + Math.sin(a) * d,
            )
          } else {
            const a = Math.random() * Math.PI * 2
            const d = Math.random() * b.island.radius * 0.8
            b.target.set(
              b.island.center[0] + Math.cos(a) * d,
              0,
              b.island.center[1] + Math.sin(a) * d,
            )
          }
        } else {
          moveDir = toT.normalize()
          root.rotation.y = lerpAngle(
            root.rotation.y,
            Math.atan2(moveDir.x, moveDir.z),
            Math.min(1, dt * 5),
          )
        }
      }
      const sp = (running ? 6.5 : 3.2) * moveDir.length()
      if (sp > 0) {
        const nx = root.position.x + moveDir.x * sp * dt
        const nz = root.position.z + moveDir.z * sp * dt
        if (this.islandAt(nx, nz) === b.island && !this.collides(nx, nz, 0.4))
          root.position.set(nx, this.groundHeight(nx, nz), nz)
        else b.target.copy(root.position)
      }
      b.h.state = sp > 0 ? (running ? 'run' : 'walk') : 'idle'
      b.h.update(dt, sp > 0 ? 1 : 0)
    }
  }

  private botShoot(b: Bot, target: THREE.Vector3, dist: number) {
    b.h.recoil(b.weapon.recoil)
    const muzzle = b.h.muzzle.getWorldPosition(new THREE.Vector3())
    const hitChance =
      botAccuracy(b.weapon.spread, dist, b.weapon.range) *
      (this.vehicle ? 0.6 : 1) *
      (this.prone ? 0.3 : this.crouching ? 0.35 : 1)
    let hit = Math.random() < hitChance
    // Crouching/prone presents a smaller target: bots aim over the body.
    const aim = target.clone().add(
      new THREE.Vector3(0, this.prone ? 0.5 : this.crouching ? 1.45 : 1.2, 0),
    )
    if (!hit)
      aim.add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.2) * 2,
          (Math.random() - 0.5) * 4,
        ),
      )
    const shotDir = aim.clone().sub(muzzle).normalize()
    const shotDistance = muzzle.distanceTo(aim)
    this.raycaster.set(muzzle, shotDir)
    this.raycaster.far = shotDistance
    const obstruction = this.raycaster.intersectObjects(
      this.solidTargets,
      false,
    )[0]
    const blocked = isBlockedByObstacle(obstruction?.distance, shotDistance, 0.8)
    const damage = damageAfterObstacleCheck(
      Math.round(b.weapon.damage * 0.45),
      obstruction?.distance,
      shotDistance,
      0.8,
    )
    if (blocked && obstruction) {
      aim.copy(obstruction.point)
      hit = false
      this.playSound('hit')
    }
    if (this.opts.training)
      this.opts.onDiagnostic?.({
        type: 'bot',
        data: {
          weapon: b.weapon.id,
          distance: Number(dist.toFixed(2)),
          visible: b.canSeePlayer,
          searching: !b.canSeePlayer && b.searchT > 0,
          blocked,
          hitChance: Number(hitChance.toFixed(3)),
          hit,
          damage: hit ? Math.round(b.weapon.damage * 0.45) : 0,
        },
      })
    this.addTracer(muzzle, aim, 0xff6b6b)
    if (!hit) return
    this.playSound('hit')
    this.hp -= damage
    const local = this.player.root.worldToLocal(b.h.root.position.clone())
    this.player.hit(local.x > 0)
    this.opts.onEvent?.({ type: 'damage' })
    if (this.hp <= 0) {
      this.hp = 0
      if (this.vehicle) this.toggleVehicle()
      this.player.die()
      this.over = 'lose'
    }
  }

  private addTracer(a: THREE.Vector3, b: THREE.Vector3, color: number) {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b])
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(2.5),
        transparent: true,
        opacity: 0.9,
      }),
    )
    this.scene.add(line)
    this.tracers.push({ line, life: 0.08 })
  }

  private spawnSparks(p: THREE.Vector3, color: number, n: number) {
    const m = new THREE.MeshBasicMaterial({ color })
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(this.unitBox, m)
      mesh.scale.setScalar(0.08 + Math.random() * 0.1)
      mesh.position.copy(p)
      this.scene.add(mesh)
      this.sparks.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          Math.random() * 5,
          (Math.random() - 0.5) * 6,
        ),
        life: 0.4 + Math.random() * 0.3,
      })
    }
  }

  private updateEffects(dt: number) {
    if (this.flash.visible) {
      this.flash.userData.t -= dt
      this.flash.rotation.z += 1.3
      if (this.flash.userData.t <= 0) this.flash.visible = false
    }
    this.tracers = this.tracers.filter((t) => {
      t.life -= dt
      ;(t.line.material as THREE.LineBasicMaterial).opacity = Math.max(
        0,
        t.life / 0.08,
      )
      if (t.life > 0) return true
      this.scene.remove(t.line)
      t.line.geometry.dispose()
      ;(t.line.material as THREE.Material).dispose()
      return false
    })
    this.sparks = this.sparks.filter((s) => {
      s.life -= dt
      s.vel.y -= GRAVITY * 0.6 * dt
      s.mesh.position.addScaledVector(s.vel, dt)
      if (s.life > 0) return true
      this.scene.remove(s.mesh)
      return false
    })
    this.debris = this.debris.filter((d) => {
      d.life -= dt
      d.vel.y -= GRAVITY * dt
      d.mesh.position.addScaledVector(d.vel, dt)
      const half = d.mesh.scale.y / 2
      if (d.mesh.position.y < half) {
        d.mesh.position.y = half
        d.vel.y *= -0.3
        d.vel.x *= 0.7
        d.vel.z *= 0.7
        d.spin.multiplyScalar(0.6)
      }
      d.mesh.rotation.x += d.spin.x * dt
      d.mesh.rotation.y += d.spin.y * dt
      if (d.life < 1) d.mesh.scale.multiplyScalar(1 - dt * 2)
      if (d.life > 0) return true
      this.scene.remove(d.mesh)
      return false
    })
    const t = performance.now() / 1000
    for (const p of [...this.pickups, ...this.medkitPickups]) {
      if (p.taken) continue
      p.group.children[0].rotation.y = t * 1.5
      p.group.position.y = 0.9 + Math.sin(t * 2 + p.group.position.x) * 0.12
    }
    if (this.snow.visible) {
      const arr = this.snow.geometry.attributes
        .position as THREE.BufferAttribute
      for (let i = 0; i < arr.count; i++) {
        let y = arr.getY(i) - dt * 2.2
        if (y < -5) y = 30
        arr.setY(i, y)
        arr.setX(i, arr.getX(i) + Math.sin(t + i) * dt * 0.3)
      }
      arr.needsUpdate = true
      this.snow.position.set(this.pos.x, 0, this.pos.z)
    }

    // Circling birds.
    for (const b of this.birds) {
      b.angle += b.speed * dt
      const cx = this.pos.x + Math.cos(b.angle) * b.radius
      const cz = this.pos.z + Math.sin(b.angle) * b.radius
      b.group.position.set(
        cx,
        b.height + Math.sin(t * 1.4 + b.angle * 2) * 1.5,
        cz,
      )
      b.group.rotation.y = -b.angle
      const flap = Math.sin(t * 9 + b.angle * 3) * 0.5
      b.wingL.rotation.z = 0.25 + flap
      b.wingR.rotation.z = -0.25 - flap
    }
  }

  private updateBiome(dt: number) {
    const isl = this.islandAt(this.pos.x, this.pos.z)
    if (isl && isl !== this.biome) {
      this.biome = isl
      this.opts.onEvent?.({ type: 'biome', text: isl.name })
    }
    const b = this.biome
    const k = Math.min(1, dt * 1.5)
    if (this.scene.background instanceof THREE.Color)
      this.scene.background.lerp(new THREE.Color(b.sky), k)
    ;(this.scene.fog as THREE.Fog).color.lerp(new THREE.Color(b.fog), k)
    this.sun.color.lerp(new THREE.Color(b.sun), k)
    this.sun.intensity += (b.sunIntensity - this.sun.intensity) * k
    this.hemi.intensity += (b.ambient - this.hemi.intensity) * k
    this.hemi.groundColor.lerp(new THREE.Color(b.ground).multiplyScalar(0.5), k)
    this.snow.visible = b.id === 'snow'
    this.sun.position.set(this.pos.x + 30, 60, this.pos.z + 20)
    this.sun.target.position.set(this.pos.x, 0, this.pos.z)
  }

  private updateCamera(dt: number) {
    const aim = this.input.aim && !this.vehicle
    // Free Fire style: tight over-the-shoulder framing, closer still when aiming.
    const dist = this.vehicle ? 11.5 : aim ? 2.4 : 3.8
    const shoulder = this.vehicle ? 0 : aim ? 0.55 : 0.8
    const height = this.vehicle ? 4.8 : this.prone ? 1 : this.crouching ? 1.4 : 1.9
    const fov = aim ? (this.weapon.id === 'sniper' ? 30 : 50) : 68
    this.camera.fov += (fov - this.camera.fov) * Math.min(1, dt * 10)
    this.camera.updateProjectionMatrix()

    const yaw = this.yaw
    const pitch = this.pitch + this.camKick
    this.camKick *= Math.max(0, 1 - dt * 12)
    const d = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      -Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    const right = new THREE.Vector3(-Math.cos(yaw), 0, Math.sin(yaw))
    const base = this.vehicle ? this.vehicle.group.position : this.pos
    const target = base
      .clone()
      .add(new THREE.Vector3(0, height, 0))
      .addScaledVector(right, shoulder)
    const cam = target.clone().addScaledVector(d, -dist)
    if (cam.y < 0.3) cam.y = 0.3
    this.camera.position.lerp(cam, Math.min(1, dt * 18))
    this.camera.lookAt(target.clone().addScaledVector(d, 20))

    // Vehicles: slowly realign camera behind the car when driving.
    if (this.vehicle && Math.abs(this.vehicle.speed) > 2)
      this.yaw = lerpAngle(this.yaw, this.vehicle.heading, Math.min(1, dt * 2))
  }

  private emitHud() {
    const hostage = this.hostage
    const hdx = hostage ? hostage.pos.x - this.pos.x : 0
    const hdz = hostage ? hostage.pos.z - this.pos.z : 0
    const hDist = Math.hypot(hdx, hdz)
    const hAngle = normalizeAngle(Math.atan2(hdx, hdz) - this.yaw)
    const hNear =
      !!hostage && !hostage.rescued && !this.vehicle && hDist < 2.6
    const hRescuing = hNear && this.input.interactHeld
    this.opts.onHud({
      hp: this.hp,
      ammo: this.ammo,
      mag: this.weapon.mag,
      reloading: this.reloadT > 0,
      weapon: this.weapon.name,
      primaryWeapon: this.weapons[0].name,
      secondaryWeapon: this.weapons[1]?.name ?? null,
      activeWeapon: this.activeWeapon,
      kills: this.kills,
      alive: this.bots.filter((b) => b.alive).length + (this.hp > 0 ? 1 : 0),
      biome: this.biome.name,
      biomeId: this.biome.id,
      canEnter: !this.vehicle && !!this.nearestVehicle(),
      inVehicle: !!this.vehicle,
      nearDoor: !this.vehicle && !!this.nearestClosedDoor(3),
      crouching: this.crouching,
      prone: this.prone,
      hostageDist: hDist,
      hostageAngle: hAngle,
      nearHostage: hNear,
      rescuing: hRescuing,
      rescueProgress: this.rescueTimer / 3,
      speed: this.vehicle ? Math.abs(Math.round(this.vehicle.speed * 3.6)) : 0,
      medkits: this.medkits,
      healing: this.healT > 0 ? 1 - this.healT / this.healDuration() : 0,
      x: this.pos.x,
      z: this.pos.z,
      yaw: this.yaw,
      over: this.over,
    })
  }

  dispose() {
    this.disposed = true
    engineStop()
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resize)
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose()
    })
    this.composer.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}

function propMaterials(pole: THREE.Material) {
  const glow = (c: number) =>
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(c).multiplyScalar(3.5),
    })
  return {
    palmTrunk: pbr(foliageSurface(0x8b6b3e)),
    palmLeaf: pbr(foliageSurface(0x2e8b3e)),
    pineTrunk: pbr(foliageSurface(0x5b3a1e)),
    pine: pbr(foliageSurface(0x1f5f3f)),
    snowCap: pbr(stoneSurface(0xf8fafc), { roughness: 0.6 }),
    cactus: pbr(foliageSurface(0x3f8f47)),
    rock: pbr(stoneSurface(0xa0673a)),
    snowRock: pbr(stoneSurface(0x8a96a6)),
    pole,
    neonPink: glow(0xff3cac),
    neonCyan: glow(0x22d3ee),
  }
}

function lerpAngle(a: number, b: number, t: number) {
  let d = b - a
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}

function normalizeAngle(a: number) {
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}
