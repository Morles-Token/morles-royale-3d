// Weapon shots use local licensed samples with procedural fallback. Engines
// and smaller effects stay procedural and route through a shared limiter.

let ctx: AudioContext | null = null
let master: GainNode | null = null

type AudioCtor = typeof AudioContext

/** Call from any user gesture; safe to call repeatedly. */
export function unlockAudio() {
  if (typeof window === 'undefined') return
  const AC: AudioCtor | undefined =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioCtor }).webkitAudioContext
  if (!AC) return
  if (!ctx) {
    ctx = new AC()
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -18
    limiter.knee.value = 12
    limiter.ratio.value = 6
    limiter.attack.value = 0.003
    limiter.release.value = 0.18
    master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(limiter)
    limiter.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  void loadGunSamples()
}

/** The shared context, or null until unlockAudio() has run. */
export function audioContext() {
  return ctx
}

// ---------------------------------------------------------------- noise
let noise: AudioBuffer | null = null
// Sources: Pixabay Content License; files are named by their existing weapon.
// Pistol 101923, SMG 79846, rifle 391562, shotgun 352038, sniper 129927.
const GUN_SAMPLE_URLS: Record<string, string> = {
  pistol: '/audio/weapons/pistol.mp3',
  smg: '/audio/weapons/smg.mp3',
  ar: '/audio/weapons/rifle.mp3',
  shotgun: '/audio/weapons/shotgun.mp3',
  sniper: '/audio/weapons/sniper.mp3',
}
const gunSamples = new Map<string, AudioBuffer>()
let gunSamplesPromise: Promise<void> | null = null
let gunSamplesFailed = false

export function weaponShotSampleUrl(weaponId: string) {
  return GUN_SAMPLE_URLS[weaponId] ?? GUN_SAMPLE_URLS.pistol
}

function loadGunSamples() {
  const c = ctx
  if (!c || gunSamplesPromise || gunSamplesFailed) return gunSamplesPromise

  gunSamplesPromise = Promise.all(
    Object.entries(GUN_SAMPLE_URLS).map(async ([weaponId, url]) => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Unable to load ${url}`)
      const buffer = await c.decodeAudioData(await response.arrayBuffer())
      gunSamples.set(weaponId, buffer)
    }),
  )
    .then(() => undefined)
    .catch((error: unknown) => {
      gunSamples.clear()
      gunSamplesFailed = true
      console.warn('No se pudieron cargar las muestras de armas.', error)
    })

  return gunSamplesPromise
}

function noiseBuffer(c: AudioContext) {
  if (!noise) {
    const len = Math.floor(c.sampleRate * 1.2)
    noise = c.createBuffer(1, len, c.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  }
  return noise
}

function blip(
  freq: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  slideTo = freq,
) {
  const c = ctx
  if (!c || !master) return
  const at = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(30, slideTo),
    at + duration,
  )
  g.gain.setValueAtTime(volume, at)
  g.gain.exponentialRampToValueAtTime(0.001, at + duration)
  osc.connect(g)
  g.connect(master)
  osc.start(at)
  osc.stop(at + duration + 0.03)
}

function thump(
  c: AudioContext,
  at: number,
  volume: number,
  duration: number,
  frequency = 115,
) {
  if (!master) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(frequency, at)
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(32, frequency * 0.34),
    at + duration * 0.9,
  )
  g.gain.setValueAtTime(volume, at)
  g.gain.exponentialRampToValueAtTime(0.001, at + duration)
  osc.connect(g)
  g.connect(master)
  osc.start(at)
  osc.stop(at + duration + 0.05)
}

function whoosh(
  c: AudioContext,
  at: number,
  profile: { duration: number; lowpass: number },
  volume: number,
  lowpassScale = 1,
) {
  if (!master) return
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c)
  src.playbackRate.value = 0.9 + Math.random() * 0.2
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(profile.lowpass * lowpassScale, at)
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(80, profile.lowpass * lowpassScale * 0.35),
    at + profile.duration,
  )
  filter.Q.value = 0.7
  const env = c.createGain()
  env.gain.setValueAtTime(volume, at)
  env.gain.exponentialRampToValueAtTime(0.0015, at + profile.duration)
  src.connect(filter).connect(env).connect(master)
  src.start(at)
  src.stop(at + profile.duration + 0.05)
}

type GunProfile = {
  duration: number
  lowpass: number
  gain: number
  boom: number
  thumpHz: number
  echo: number
}

const GUNS: Record<string, GunProfile> = {
  pistol: {
    duration: 0.1,
    lowpass: 2600,
    gain: 0.5,
    boom: 0.14,
    thumpHz: 155,
    echo: 0,
  },
  smg: {
    duration: 0.06,
    lowpass: 1950,
    gain: 0.36,
    boom: 0.08,
    thumpHz: 125,
    echo: 0,
  },
  ar: {
    duration: 0.12,
    lowpass: 1650,
    gain: 0.48,
    boom: 0.2,
    thumpHz: 100,
    echo: 0,
  },
  shotgun: {
    duration: 0.32,
    lowpass: 1100,
    gain: 0.58,
    boom: 0.38,
    thumpHz: 72,
    echo: 0,
  },
  sniper: {
    duration: 0.42,
    lowpass: 850,
    gain: 0.64,
    boom: 0.44,
    thumpHz: 52,
    echo: 0.16,
  },
}

export function weaponShotProfile(weaponId: string) {
  return GUNS[weaponId] ?? GUNS.pistol
}

function playGunSample(c: AudioContext, weaponId: string, gain: number) {
  const sample = gunSamples.get(weaponId) ?? gunSamples.get('pistol')
  if (!sample || !master) return false
  const source = c.createBufferSource()
  const volume = c.createGain()
  source.buffer = sample
  volume.gain.value = gain
  source.connect(volume).connect(master)
  source.start(c.currentTime)
  return true
}

function playProceduralShot(c: AudioContext, weaponId: string) {
  const p = weaponShotProfile(weaponId)
  const at = c.currentTime
  whoosh(c, at, p, p.gain)
  thump(c, at, p.boom, p.duration, p.thumpHz)
  if (p.echo > 0) {
    whoosh(c, at + p.echo, p, p.gain * 0.3, 0.5)
    thump(c, at + p.echo, p.boom * 0.3, p.duration * 0.7, p.thumpHz * 0.8)
  }
}

/** Play the matching downloaded weapon sample, with synthesis as load fallback. */
export function shot(weaponId: string) {
  const c = ctx
  if (!c || !master) return
  const p = weaponShotProfile(weaponId)
  if (playGunSample(c, weaponId, p.gain)) return
  void loadGunSamples()
  playProceduralShot(c, weaponId)
}

export function reloadSound() {
  blip(380, 0.07, 'square', 0.03, 260)
  setTimeout(() => blip(300, 0.08, 'square', 0.025, 200), 90)
}

export function hitSound() {
  blip(820, 0.05, 'square', 0.035, 520)
}

export function pickupSound() {
  blip(900, 0.09, 'sine', 0.045, 1400)
}

export function stepSound() {
  const c = ctx
  if (!c || !master) return
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c)
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 280
  const g = c.createGain()
  g.gain.setValueAtTime(0.16, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.09)
  src.connect(f).connect(g).connect(master)
  src.start()
  src.stop(c.currentTime + 0.15)
}

/** Soft wind swell for the background ambience. */
export function ambienceSound() {
  const c = ctx
  if (!c || !master) return
  const at = c.currentTime
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c)
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 320
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.012, at + 0.45)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2)
  src.connect(f).connect(g).connect(master)
  src.start(at)
  src.stop(at + 2.3)
}

// ---------------------------------------------------------------- vehicle
let engine: {
  oscA: OscillatorNode
  oscB: OscillatorNode
  filter: BiquadFilterNode
  gain: GainNode
} | null = null

/** Start the car engine loop; call when the player gets into a jeep. */
export function engineStart() {
  const c = ctx
  if (!c || !master || engine) return
  const oscA = c.createOscillator()
  const oscB = c.createOscillator()
  oscA.type = 'sawtooth'
  oscB.type = 'square'
  oscA.frequency.value = 46
  oscB.frequency.value = 69
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 420
  filter.Q.value = 2
  const gain = c.createGain()
  gain.gain.value = 0
  oscA.connect(filter)
  oscB.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  oscA.start()
  oscB.start()
  engine = { oscA, oscB, filter, gain }
}

/** ratio: 0 = idle, 1 = full throttle. Pitch and volume follow it. */
export function engineUpdate(ratio: number) {
  const c = ctx
  if (!c || !engine) return
  const r = Math.max(0, Math.min(1, ratio))
  const now = c.currentTime
  engine.oscA.frequency.setTargetAtTime(46 + r * 74, now, 0.08)
  engine.oscB.frequency.setTargetAtTime(69 + r * 111, now, 0.08)
  engine.filter.frequency.setTargetAtTime(380 + r * 900, now, 0.1)
  engine.gain.gain.setTargetAtTime(0.05 + r * 0.05, now, 0.12)
}

/** Stop the engine loop with a short fade. */
export function engineStop() {
  const c = ctx
  if (!engine || !c) return
  const e = engine
  engine = null
  e.gain.gain.setTargetAtTime(0, c.currentTime, 0.1)
  setTimeout(() => {
    try {
      e.oscA.stop()
      e.oscB.stop()
    } catch {
      // Already stopped.
    }
  }, 350)
}
