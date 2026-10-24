// Procedural PBR textures drawn on canvases. Every surface gets a colour map with
// wear (grime, stains, scratches, cracks), plus a normal map derived from a
// height field and a roughness map, so lighting picks up relief and shine.
import * as THREE from 'three'
import type { BiomeId } from './fixtures'

export const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')

type Ctx = CanvasRenderingContext2D
type Draw = (c: Ctx, s: number, r: () => number) => void

export type SurfaceMaps = {
  map: THREE.CanvasTexture
  normalMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

function canvas(size: number, draw: Draw, seed: number) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  draw(cv.getContext('2d', { willReadFrequently: true })!, size, rng(seed))
  return cv
}

function texture(cv: HTMLCanvasElement, srgb: boolean) {
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 4
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Tangent-space normal map from the red channel of a grayscale height canvas (tileable). */
function heightToNormal(height: HTMLCanvasElement, strength: number) {
  const s = height.width
  const src = height.getContext('2d')!.getImageData(0, 0, s, s).data
  const out = document.createElement('canvas')
  out.width = out.height = s
  const ctx = out.getContext('2d')!
  const img = ctx.createImageData(s, s)
  const h = (x: number, y: number) =>
    src[(((y + s) % s) * s + ((x + s) % s)) * 4] / 255
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength
      const len = Math.hypot(dx, dy, 1)
      const i = (y * s + x) * 4
      img.data[i] = (-dx / len) * 127 + 128
      img.data[i + 1] = (dy / len) * 127 + 128
      img.data[i + 2] = (1 / len) * 127 + 128
      img.data[i + 3] = 255
    }
  ctx.putImageData(img, 0, 0)
  return out
}

function surface(
  size: number,
  seed: number,
  color: Draw,
  height: Draw,
  roughness: Draw,
  normalStrength: number,
  repeat: number,
): SurfaceMaps {
  const maps = {
    map: texture(canvas(size, color, seed), true),
    normalMap: texture(
      heightToNormal(canvas(size, height, seed), normalStrength),
      false,
    ),
    roughnessMap: texture(canvas(size, roughness, seed), false),
  }
  Object.values(maps).forEach((t) => t.repeat.set(repeat, repeat))
  return maps
}

// ---------- drawing primitives ----------
const fill = (c: Ctx, s: number, style: string) => {
  c.fillStyle = style
  c.fillRect(0, 0, s, s)
}

/** Soft blotches: dirt, grime, puddles, melt patches. */
function blotches(
  c: Ctx,
  s: number,
  r: () => number,
  n: number,
  rgba: string,
  min: number,
  max: number,
) {
  for (let i = 0; i < n; i++) {
    const x = r() * s
    const y = r() * s
    const rad = min + r() * (max - min)
    const g = c.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, rgba)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = g
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
}

function specks(
  c: Ctx,
  s: number,
  r: () => number,
  n: number,
  colors: string[],
  min = 1,
  max = 3,
) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[i % colors.length]
    const w = min + r() * (max - min)
    c.fillRect(r() * s, r() * s, w, w)
  }
}

/** Jagged crack lines. */
function cracks(
  c: Ctx,
  s: number,
  r: () => number,
  n: number,
  style: string,
  width = 1,
) {
  c.strokeStyle = style
  c.lineWidth = width
  for (let i = 0; i < n; i++) {
    let x = r() * s
    let y = r() * s
    c.beginPath()
    c.moveTo(x, y)
    for (let k = 0; k < 6; k++) {
      x += (r() - 0.5) * s * 0.12
      y += (r() - 0.3) * s * 0.1
      c.lineTo(x, y)
    }
    c.stroke()
  }
}

function scratches(
  c: Ctx,
  s: number,
  r: () => number,
  n: number,
  style: string,
) {
  c.strokeStyle = style
  c.lineWidth = 1
  for (let i = 0; i < n; i++) {
    const x = r() * s
    const y = r() * s
    const a = r() * Math.PI
    const l = 4 + r() * s * 0.15
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    c.stroke()
  }
}

// ---------- surfaces ----------
const GROUND_SPECKS: Record<Exclude<BiomeId, 'urban'>, string[]> = {
  tropical: ['#3e9142', '#5cbf60', '#2f7a33', '#7ccf5a'],
  snow: ['#dbe6f3', '#ffffff', '#c7d6e8', '#e8f0fa'],
  desert: ['#d6a764', '#edc78e', '#c99555', '#f2d3a0'],
}

export function groundSurface(biome: BiomeId, base: number): SurfaceMaps {
  const urban = biome === 'urban'
  const seed = biome.length * 99
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(base))
    if (urban) {
      specks(c, s, r, 900, ['#4a505b', '#60666f', '#3d424b'], 1, 2)
      blotches(c, s, r, 14, 'rgba(20,22,28,0.35)', 10, 40) // oil stains
      c.strokeStyle = 'rgba(229,231,235,0.85)'
      c.lineWidth = 3
      c.setLineDash([16, 12])
      c.beginPath()
      c.moveTo(s / 2, 0)
      c.lineTo(s / 2, s)
      c.moveTo(0, s / 2)
      c.lineTo(s, s / 2)
      c.stroke()
      c.setLineDash([])
      c.fillStyle = '#6b7280'
      c.fillRect(0, 0, s, 18)
      c.fillRect(0, 0, 18, s)
      cracks(c, s, r, 10, 'rgba(25,27,32,0.7)')
      return
    }
    specks(c, s, r, 2200, GROUND_SPECKS[biome], 2, 5)
    if (biome === 'tropical')
      blotches(c, s, r, 18, 'rgba(110,80,40,0.25)', 8, 30) // worn dirt
    if (biome === 'snow') blotches(c, s, r, 12, 'rgba(160,190,225,0.3)', 10, 34) // blue ice
    if (biome === 'desert') {
      c.strokeStyle = 'rgba(160,110,50,0.25)'
      for (let y = 0; y < s; y += 22) {
        c.beginPath()
        for (let x = 0; x <= s; x += 8) c.lineTo(x, y + Math.sin(x / 20) * 5)
        c.stroke()
      }
      blotches(c, s, r, 10, 'rgba(120,70,30,0.2)', 10, 30)
    }
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#808080')
    if (urban) {
      specks(c, s, r, 1600, ['#6a6a6a', '#9a9a9a'], 1, 2)
      cracks(c, s, r, 10, '#303030', 2)
      c.fillStyle = '#b0b0b0'
      c.fillRect(0, 0, s, 18) // raised kerb
      c.fillRect(0, 0, 18, s)
      return
    }
    if (biome === 'desert') {
      for (let y = 0; y < s; y++) {
        const v = 128 + Math.sin((y + Math.sin(y / 9) * 4) / 3.5) * 50
        c.fillStyle = `rgb(${v},${v},${v})`
        c.fillRect(0, y, s, 1)
      }
    }
    blotches(
      c,
      s,
      r,
      40,
      biome === 'snow' ? 'rgba(255,255,255,0.35)' : 'rgba(40,40,40,0.4)',
      4,
      16,
    )
    specks(c, s, r, 1400, ['#5a5a5a', '#a8a8a8'], 1, 3)
  }
  const roughness: Draw = (c, s, r) => {
    const base = { tropical: 230, snow: 150, desert: 245, urban: 215 }[biome]
    fill(c, s, `rgb(${base},${base},${base})`)
    if (biome === 'snow') blotches(c, s, r, 12, 'rgba(40,40,40,0.8)', 10, 34) // shiny ice
    if (urban) blotches(c, s, r, 14, 'rgba(60,60,60,0.7)', 10, 40) // glossy oil
    specks(c, s, r, 600, ['#c8c8c8', '#ffffff'], 1, 3)
  }
  return surface(
    256,
    seed,
    color,
    height,
    roughness,
    urban ? 3 : 2.2,
    urban ? 10 : 18,
  )
}

/** Facade with windows, paint wear, damp stains at the base and cracks. Lit buildings also get an emissive window map. */
export function wallSurface(
  wall: number,
  windowColor: string,
  glow: boolean,
  seed: number,
): SurfaceMaps & { emissiveMap?: THREE.CanvasTexture } {
  const windows = (
    cb: (x: number, y: number, i: number, j: number) => void,
  ) => {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) cb(16 + i * 64, 22 + j * 56, i, j)
  }
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(wall))
    specks(c, s, r, 500, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.08)'], 1, 3)
    blotches(c, s, r, 6, 'rgba(0,0,0,0.14)', 8, 24) // chipped paint / grime
    const damp = c.createLinearGradient(0, s, 0, s - 28)
    damp.addColorStop(0, 'rgba(30,20,10,0.35)')
    damp.addColorStop(1, 'rgba(30,20,10,0)')
    c.fillStyle = damp
    c.fillRect(0, s - 28, s, 28)
    windows((x, y, i, j) => {
      c.fillStyle = glow && (i + j) % 2 === 0 ? '#ffe08a' : windowColor
      c.fillRect(x, y, 34, 30)
      c.strokeStyle = 'rgba(255,255,255,0.5)'
      c.strokeRect(x, y, 34, 30)
      // Rain streaks under each sill.
      c.fillStyle = 'rgba(0,0,0,0.12)'
      c.fillRect(x + 4, y + 31, 3, 10 + r() * 10)
      c.fillRect(x + 24, y + 31, 2, 6 + r() * 10)
    })
    cracks(c, s, r, 3, 'rgba(0,0,0,0.3)')
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#909090')
    specks(c, s, r, 900, ['#7a7a7a', '#a5a5a5'], 1, 3)
    c.fillStyle = '#787878' // horizontal panel seams
    for (let y = 0; y < s; y += 16) c.fillRect(0, y, s, 1)
    windows((x, y) => {
      c.fillStyle = '#d0d0d0' // frame stands out
      c.fillRect(x - 3, y - 3, 40, 36)
      c.fillStyle = '#303030' // recessed glass
      c.fillRect(x, y, 34, 30)
    })
    cracks(c, s, r, 3, '#404040', 2)
  }
  const roughness: Draw = (c, s, r) => {
    fill(c, s, '#e0e0e0')
    specks(c, s, r, 300, ['#f8f8f8', '#c0c0c0'], 1, 4)
    windows((x, y) => {
      c.fillStyle = '#202020' // glass is glossy
      c.fillRect(x, y, 34, 30)
    })
  }
  const maps: SurfaceMaps & { emissiveMap?: THREE.CanvasTexture } = surface(
    128,
    seed,
    color,
    height,
    roughness,
    4,
    1,
  )
  if (glow)
    maps.emissiveMap = texture(
      canvas(
        128,
        (c, s) => {
          fill(c, s, '#000')
          windows((x, y, i, j) => {
            c.fillStyle = (i + j) % 2 === 0 ? '#ffd27a' : '#1a2440'
            c.fillRect(x, y, 34, 30)
          })
        },
        seed,
      ),
      true,
    )
  return maps
}

/**
 * Neutral wear layer (near-white so it tints by the material colour): grime,
 * scuffs and fine grain. Shared by every small prop so nothing is flat-shaded.
 */
export function grimeSurface(): SurfaceMaps {
  const color: Draw = (c, s, r) => {
    fill(c, s, '#f2f2f2')
    specks(c, s, r, 900, ['rgba(0,0,0,0.07)', 'rgba(255,255,255,0.4)'], 1, 3)
    blotches(c, s, r, 10, 'rgba(60,45,30,0.18)', 6, 22)
    scratches(c, s, r, 20, 'rgba(0,0,0,0.12)')
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#808080')
    specks(c, s, r, 1200, ['#707070', '#949494'], 1, 3)
    scratches(c, s, r, 20, '#555555')
  }
  const roughness: Draw = (c, s, r) => {
    fill(c, s, '#d0d0d0')
    blotches(c, s, r, 10, 'rgba(255,255,255,0.5)', 6, 22)
    scratches(c, s, r, 20, '#ffffff')
  }
  return surface(128, 4242, color, height, roughness, 2, 1)
}

/** Painted metal with scratches, mud splashes and rust: vehicle bodies. */
export function paintedMetalSurface(paint: number, seed = 7): SurfaceMaps {
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(paint))
    blotches(c, s, r, 10, 'rgba(90,60,30,0.35)', 4, 14) // mud
    blotches(c, s, r, 5, 'rgba(140,60,20,0.35)', 2, 8) // rust
    scratches(c, s, r, 40, 'rgba(220,220,220,0.35)')
    const mud = c.createLinearGradient(0, s, 0, s * 0.6)
    mud.addColorStop(0, 'rgba(70,50,30,0.5)')
    mud.addColorStop(1, 'rgba(70,50,30,0)')
    c.fillStyle = mud
    c.fillRect(0, s * 0.6, s, s * 0.4)
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#808080')
    scratches(c, s, r, 40, '#505050')
    blotches(c, s, r, 12, 'rgba(255,255,255,0.25)', 2, 6) // dents
  }
  const roughness: Draw = (c, s, r) => {
    fill(c, s, '#707070')
    scratches(c, s, r, 40, '#e0e0e0')
    blotches(c, s, r, 10, 'rgba(255,255,255,0.6)', 4, 14)
  }
  return surface(128, seed, color, height, roughness, 3, 1)
}

/** Weathered planks for bridges. */
export function woodSurface(base: number, repeat: number): SurfaceMaps {
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(base))
    for (let x = 0; x < s; x += 16) {
      c.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.15})`
      c.fillRect(x, 0, 16, s)
      c.fillStyle = 'rgba(30,15,5,0.6)'
      c.fillRect(x, 0, 1, s)
    }
    c.strokeStyle = 'rgba(40,20,5,0.25)'
    for (let i = 0; i < 40; i++) {
      const x = r() * s
      c.beginPath()
      c.moveTo(x, 0)
      c.bezierCurveTo(x + 3, s * 0.3, x - 3, s * 0.6, x + 1, s)
      c.stroke()
    }
    blotches(c, s, r, 6, 'rgba(0,0,0,0.2)', 6, 20)
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#909090')
    c.fillStyle = '#303030'
    for (let x = 0; x < s; x += 16) c.fillRect(x, 0, 2, s)
    specks(c, s, r, 400, ['#808080', '#a0a0a0'], 1, 2)
  }
  const roughness: Draw = (c, s) => fill(c, s, '#e8e8e8')
  return surface(128, base, color, height, roughness, 3, repeat)
}

/** Generic bumpy stone: rocks and rubble. */
export function stoneSurface(base: number): SurfaceMaps {
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(base))
    specks(c, s, r, 900, ['rgba(0,0,0,0.15)', 'rgba(255,255,255,0.12)'], 1, 4)
    blotches(c, s, r, 10, 'rgba(0,0,0,0.2)', 6, 20)
    cracks(c, s, r, 4, 'rgba(0,0,0,0.35)')
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#808080')
    blotches(c, s, r, 50, 'rgba(255,255,255,0.3)', 4, 18)
    blotches(c, s, r, 30, 'rgba(0,0,0,0.3)', 4, 14)
    cracks(c, s, r, 4, '#303030', 2)
  }
  const roughness: Draw = (c, s, r) => {
    fill(c, s, '#e6e6e6')
    specks(c, s, r, 300, ['#c0c0c0'], 1, 3)
  }
  return surface(128, base, color, height, roughness, 3, 1)
}

/** Bark/foliage-style noise so vegetation isn't flat-shaded either. */
export function foliageSurface(base: number): SurfaceMaps {
  const color: Draw = (c, s, r) => {
    fill(c, s, hex(base))
    specks(c, s, r, 700, ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.1)'], 1, 4)
  }
  const height: Draw = (c, s, r) => {
    fill(c, s, '#808080')
    for (let x = 0; x < s; x += 6) {
      c.fillStyle = r() > 0.5 ? '#6a6a6a' : '#9a9a9a'
      c.fillRect(x, 0, 3, s)
    }
  }
  const roughness: Draw = (c, s) => fill(c, s, '#d8d8d8')
  return surface(64, base, color, height, roughness, 2, 1)
}

/** Clones a map set with its own tiling (the image data stays shared on the GPU). */
export function tiled<T extends Partial<Record<string, THREE.Texture>>>(
  maps: T,
  x: number,
  y: number,
): T {
  const out = {} as Record<string, THREE.Texture>
  for (const [k, t] of Object.entries(maps)) {
    if (!t) continue
    const c = t.clone()
    c.repeat.set(x, y)
    out[k] = c
  }
  return out as T
}

export function pbr(
  maps: SurfaceMaps,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  return new THREE.MeshStandardMaterial({ ...maps, roughness: 1, ...extra })
}
