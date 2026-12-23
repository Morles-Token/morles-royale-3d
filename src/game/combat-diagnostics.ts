export function projectileDamage(totalDamage: number, projectileCount: number) {
  return projectileCount > 0 ? totalDamage / projectileCount : 0
}

export function isDebugFpsEnabled(search: string) {
  return new URLSearchParams(search).get('debug') === '1'
}

export function shouldUseAimAssist(isAiming: boolean) {
  return isAiming
}

export function spreadOffset(sample: number, spread: number) {
  return (sample - 0.5) * spread
}

export function isWithinWeaponRange(distance: number, range: number) {
  return distance >= 0 && distance <= range
}

export function isBlockedByObstacle(
  obstacleDistance: number | undefined,
  targetDistance: number,
  clearance = 0.6,
) {
  return (
    obstacleDistance !== undefined &&
    obstacleDistance < targetDistance - clearance
  )
}

export function damageAfterObstacleCheck(
  damage: number,
  obstacleDistance: number | undefined,
  targetDistance: number,
  clearance = 0.6,
) {
  return isBlockedByObstacle(obstacleDistance, targetDistance, clearance)
    ? 0
    : damage
}

export function botAccuracy(
  spread: number,
  distance: number,
  range: number,
) {
  if (range <= 0) return 0.08
  return Math.max(0.08, Math.min(0.65, 0.72 - spread * 3 - (distance / range) * 0.35))
}

export type ShotDiagnostic = {
  weapon: string
  aimed: boolean
  distance: number
  damage: number
  pelletCount: number
  hits: number
  fireRate: number
  spread: number
  recoil: number
  range: number
  targetHp?: number
  impacts: Array<{
    x: number
    y: number
    z: number
    distance: number
    damage: number
    target: string
    remainingHp?: number
  }>
}

export type CombatDiagnostic =
  | { type: 'shot'; data: ShotDiagnostic }
  | {
      type: 'bot'
      data: {
        weapon: string
        distance: number
        visible: boolean
        searching: boolean
        blocked: boolean
        hitChance: number
        hit: boolean
        damage: number
      }
    }
  | {
      type: 'fps'
      data: {
        fps: number
        frameMsMean?: number
        frameMsP95?: number
        drawCalls?: number
        triangles?: number
        textureCount?: number
        textureMemoryMiB?: number
        activeBots?: number
        visionRaycasts?: number
      }
    }
