import { describe, expect, it } from 'vitest'
import { WEAPONS } from './fixtures'
import {
  botAccuracy,
  damageAfterObstacleCheck,
  isDebugFpsEnabled,
  isBlockedByObstacle,
  isWithinWeaponRange,
  projectileDamage,
  shouldUseAimAssist,
  spreadOffset,
} from './combat-diagnostics'

describe('combat diagnostic calculations', () => {
  it('splits shotgun damage evenly across six pellets', () => {
    const pelletDamage = projectileDamage(42, 6)
    expect(pelletDamage).toBe(7)
    expect(pelletDamage * 6).toBe(42)
  })

  it('reports no projectile damage for an empty volley', () => {
    expect(projectileDamage(42, 0)).toBe(0)
  })

  it('does not multiply shotgun damage when all six pellets hit', () => {
    const perPellet = projectileDamage(42, 6)
    const accumulatedDamage = Array.from({ length: 6 }, () => perPellet).reduce(
      (total, damage) => total + damage,
      0,
    )
    expect(perPellet).toBe(7)
    expect(accumulatedDamage).toBe(42)
  })

  it('accepts shots at the weapon range boundary only', () => {
    expect(isWithinWeaponRange(20, 20)).toBe(true)
    expect(isWithinWeaponRange(20.1, 20)).toBe(false)
    expect(isWithinWeaponRange(-1, 20)).toBe(false)
  })

  it('identifies the nearest obstacle before a target', () => {
    expect(isBlockedByObstacle(4, 10)).toBe(true)
    expect(isBlockedByObstacle(9.5, 10)).toBe(false)
    expect(isBlockedByObstacle(undefined, 10)).toBe(false)
  })

  it('applies no target damage when the first obstacle is closer', () => {
    expect(damageAfterObstacleCheck(42, 4, 10, 0.8)).toBe(0)
    expect(damageAfterObstacleCheck(42, 9.5, 10, 0.8)).toBe(42)
  })

  it('reduces bot accuracy with distance and weapon spread', () => {
    expect(botAccuracy(0.02, 10, 100)).toBeGreaterThan(
      botAccuracy(0.05, 80, 100),
    )
    expect(botAccuracy(0.02, 1000, 100)).toBe(0.08)
  })

  it('keeps the five weapon combat stats defined and usable by bot accuracy', () => {
    expect(WEAPONS.map(({ id }) => id)).toEqual([
      'pistol',
      'smg',
      'ar',
      'shotgun',
      'sniper',
    ])

    expect(
      Object.fromEntries(
        WEAPONS.map(({ id, damage, range, fireRate, spread }) => [
          id,
          { damage, range, fireRate, spread },
        ]),
      ),
    ).toEqual({
      pistol: { damage: 17, range: 55, fireRate: 3.2, spread: 0.018 },
      smg: { damage: 8, range: 42, fireRate: 12, spread: 0.045 },
      ar: { damage: 16, range: 75, fireRate: 6.5, spread: 0.025 },
      shotgun: { damage: 42, range: 20, fireRate: 1.1, spread: 0.075 },
      sniper: { damage: 90, range: 150, fireRate: 0.65, spread: 0.003 },
    })

    for (const weapon of WEAPONS) {
      expect(weapon.damage).toBeGreaterThan(0)
      expect(weapon.range).toBeGreaterThan(0)
      expect(weapon.fireRate).toBeGreaterThan(0)
      expect(weapon.spread).toBeGreaterThanOrEqual(0)
      expect(Number.isFinite(botAccuracy(weapon.spread, 10, weapon.range))).toBe(
        true,
      )
    }
  })

  it('enables aim assist only while aiming and keeps nonzero shot spread', () => {
    expect(shouldUseAimAssist(false)).toBe(false)
    expect(shouldUseAimAssist(true)).toBe(true)
    expect(spreadOffset(0.75, 0.08)).toBeCloseTo(0.02)
    expect(spreadOffset(0.25, 0.08)).toBeCloseTo(-0.02)
  })

  it('enables the FPS option only for debug=1', () => {
    expect(isDebugFpsEnabled('?debug=1')).toBe(true)
    expect(isDebugFpsEnabled('?debug=0')).toBe(false)
    expect(isDebugFpsEnabled('?other=1')).toBe(false)
  })
})
