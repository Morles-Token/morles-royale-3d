import { describe, expect, it } from 'vitest'
import { weaponShotProfile, weaponShotSampleUrl } from './audio'

describe('weapon shot sound profiles', () => {
  it('defines a distinct, valid sound profile for each existing weapon', () => {
    const weaponIds = ['pistol', 'smg', 'ar', 'shotgun', 'sniper']
    const profiles = weaponIds.map(weaponShotProfile)

    expect(profiles).toHaveLength(5)
    for (const profile of profiles) {
      expect(profile.duration).toBeGreaterThan(0)
      expect(profile.lowpass).toBeGreaterThan(0)
      expect(profile.gain).toBeGreaterThan(0)
      expect(profile.boom).toBeGreaterThan(0)
      expect(profile.thumpHz).toBeGreaterThan(0)
    }
    expect(new Set(profiles.map((profile) => profile.thumpHz)).size).toBe(5)
  })

  it('falls back to the pistol profile for unknown weapon ids', () => {
    expect(weaponShotProfile('unknown')).toEqual(weaponShotProfile('pistol'))
  })

  it('maps each existing weapon to its downloaded sample', () => {
    expect(
      ['pistol', 'smg', 'ar', 'shotgun', 'sniper'].map(weaponShotSampleUrl),
    ).toEqual([
      '/audio/weapons/pistol.mp3',
      '/audio/weapons/smg.mp3',
      '/audio/weapons/rifle.mp3',
      '/audio/weapons/shotgun.mp3',
      '/audio/weapons/sniper.mp3',
    ])
  })
})
