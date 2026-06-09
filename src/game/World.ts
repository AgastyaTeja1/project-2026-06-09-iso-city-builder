import type { Tile, TileType, ZoneType } from '@/types/game'
import { WORLD_SIZE } from './constants'

export function createEmptyTile(): Tile {
  return {
    type: 'grass',
    zone: 'none',
    elevation: 0,
    hasRoad: false,
    hasPower: false,
    happiness: 50,
    population: 0,
    lastUpdated: 0,
  }
}

export function createWorld(): Tile[][] {
  const world: Tile[][] = []
  for (let x = 0; x < WORLD_SIZE; x++) {
    world[x] = []
    for (let y = 0; y < WORLD_SIZE; y++) {
      const tile = createEmptyTile()
      // Add some natural water bodies
      const dx = x - WORLD_SIZE / 2
      const dy = y - WORLD_SIZE / 2
      if (dx * dx + dy * dy < 10) {
        tile.type = 'water'
      } else if (Math.random() < 0.03) {
        tile.type = 'tree'
      }
      world[x][y] = tile
    }
  }
  return world
}

export function isInBounds(world: Tile[][], x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < world.length && y < (world[0]?.length ?? 0)
}

export function getTile(world: Tile[][], x: number, y: number): Tile | null {
  if (!isInBounds(world, x, y)) return null
  return world[x][y]
}

export function setTile(world: Tile[][], x: number, y: number, updates: Partial<Tile>): Tile[][] {
  if (!isInBounds(world, x, y)) return world
  const next = world.map((col) => [...col])
  next[x][y] = { ...next[x][y], ...updates, lastUpdated: Date.now() }
  return next
}

export function countTileType(world: Tile[][], type: TileType): number {
  let count = 0
  for (const col of world) {
    for (const tile of col) {
      if (tile.type === type) count++
    }
  }
  return count
}

export function countZone(world: Tile[][], zone: ZoneType): number {
  let count = 0
  for (const col of world) {
    for (const tile of col) {
      if (tile.zone === zone) count++
    }
  }
  return count
}

export function getTotalPopulation(world: Tile[][]): number {
  let total = 0
  for (const col of world) {
    for (const tile of col) {
      total += tile.population
    }
  }
  return total
}

export function getHappinessAverage(world: Tile[][]): number {
  let total = 0
  let count = 0
  for (const col of world) {
    for (const tile of col) {
      if (tile.population > 0) {
        total += tile.happiness
        count++
      }
    }
  }
  return count === 0 ? 50 : Math.round(total / count)
}

export function computeRoadType(
  world: Tile[][],
  x: number,
  y: number
): TileType {
  const n = getTile(world, x, y - 1)?.hasRoad ?? false
  const s = getTile(world, x, y + 1)?.hasRoad ?? false
  const e = getTile(world, x + 1, y)?.hasRoad ?? false
  const w = getTile(world, x - 1, y)?.hasRoad ?? false

  const count = [n, s, e, w].filter(Boolean).length

  if (count === 4) return 'road_cross'
  if (count === 3) {
    if (!n) return 'road_t_n'
    if (!s) return 'road_t_s'
    if (!e) return 'road_t_e'
    return 'road_t_w'
  }
  if (n && s) return 'road_v'
  if (e && w) return 'road_h'
  if (n && e) return 'road_corner_ne'
  if (n && w) return 'road_corner_nw'
  if (s && e) return 'road_corner_se'
  if (s && w) return 'road_corner_sw'
  return 'road_h'
}

export function updateRoadTiles(world: Tile[][], x: number, y: number): Tile[][] {
  let next = world
  const neighbors = [
    [x, y],
    [x, y - 1],
    [x, y + 1],
    [x - 1, y],
    [x + 1, y],
  ]
  for (const [nx, ny] of neighbors) {
    const tile = getTile(next, nx, ny)
    if (tile?.hasRoad) {
      const roadType = computeRoadType(next, nx, ny)
      next = setTile(next, nx, ny, { type: roadType })
    }
  }
  return next
}
