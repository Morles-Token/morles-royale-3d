export type BuildingCollider = {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  height: number
}

export function suburbanCollisionLayout(
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  doorWidth = 2,
  wallThickness = 0.4,
) {
  const front = z + depth / 2 - wallThickness / 2
  const walls: BuildingCollider[] = [
    {
      minX: x - width / 2,
      maxX: x - doorWidth / 2,
      minZ: front - wallThickness / 2,
      maxZ: front + wallThickness / 2,
      height,
    },
    {
      minX: x + doorWidth / 2,
      maxX: x + width / 2,
      minZ: front - wallThickness / 2,
      maxZ: front + wallThickness / 2,
      height,
    },
    {
      minX: x - width / 2,
      maxX: x + width / 2,
      minZ: z - depth / 2 - wallThickness / 2,
      maxZ: z - depth / 2 + wallThickness / 2,
      height,
    },
    {
      minX: x - width / 2 - wallThickness / 2,
      maxX: x - width / 2 + wallThickness / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2,
      height,
    },
    {
      minX: x + width / 2 - wallThickness / 2,
      maxX: x + width / 2 + wallThickness / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2,
      height,
    },
  ]

  return {
    walls,
    door: {
      minX: x - doorWidth / 2,
      maxX: x + doorWidth / 2,
      minZ: front - wallThickness / 2,
      maxZ: front + wallThickness / 2,
      height: Math.min(2.2, height),
    } satisfies BuildingCollider,
    hingeX: -doorWidth / 2 + 0.05,
    hingeZ: depth / 2 - wallThickness - 0.05,
    doorWidth,
    doorHeight: Math.min(2.2, height),
  }
}

