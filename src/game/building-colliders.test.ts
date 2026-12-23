import { describe, expect, it } from 'vitest'
import { suburbanCollisionLayout } from './building-colliders'

function isBlocked(layout: ReturnType<typeof suburbanCollisionLayout>, x: number, z: number) {
  return layout.walls.some(
    (wall) => x >= wall.minX && x <= wall.maxX && z >= wall.minZ && z <= wall.maxZ,
  )
}

describe('suburban house collision layout', () => {
  it('leaves a walkable doorway while retaining the surrounding walls', () => {
    const layout = suburbanCollisionLayout(10, 20, 16, 14, 8)
    const front = 20 + 14 / 2

    expect(isBlocked(layout, 10, front)).toBe(false)
    expect(isBlocked(layout, 5, front)).toBe(true)
    expect(isBlocked(layout, 10, 20 - 14 / 2)).toBe(true)
    expect(layout.door.height).toBe(2.2)
  })
})
