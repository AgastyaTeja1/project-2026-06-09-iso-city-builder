import { describe, it, expect } from 'vitest'
import {
  createEmptyTile,
  createWorld,
  isInBounds,
  getTile,
  setTile,
  countTileType,
  getTotalPopulation,
  getHappinessAverage,
  computeRoadType,
  updateRoadTiles,
} from '../src/game/World'
import { WORLD_SIZE } from '../src/game/constants'

describe('createEmptyTile', () => {
  it('creates a grass tile with defaults', () => {
    const t = createEmptyTile()
    expect(t.type).toBe('grass')
    expect(t.zone).toBe('none')
    expect(t.population).toBe(0)
    expect(t.happiness).toBe(50)
  })
})

describe('createWorld', () => {
  it(`creates a ${WORLD_SIZE}x${WORLD_SIZE} grid`, () => {
    const w = createWorld()
    expect(w.length).toBe(WORLD_SIZE)
    expect(w[0].length).toBe(WORLD_SIZE)
  })

  it('has water near center', () => {
    const w = createWorld()
    const centerX = Math.floor(WORLD_SIZE / 2)
    const centerY = Math.floor(WORLD_SIZE / 2)
    expect(w[centerX][centerY].type).toBe('water')
  })
})

describe('isInBounds', () => {
  const w = createWorld()
  it('returns true for valid coords', () => expect(isInBounds(w, 0, 0)).toBe(true))
  it('returns false for negative x', () => expect(isInBounds(w, -1, 0)).toBe(false))
  it('returns false for out-of-range y', () => expect(isInBounds(w, 0, WORLD_SIZE)).toBe(false))
})

describe('getTile / setTile', () => {
  it('returns null for out-of-bounds', () => {
    const w = createWorld()
    expect(getTile(w, -1, 0)).toBeNull()
  })

  it('sets tile fields correctly', () => {
    const w = createWorld()
    const w2 = setTile(w, 5, 5, { type: 'house_1', population: 4 })
    expect(w2[5][5].type).toBe('house_1')
    expect(w2[5][5].population).toBe(4)
    // Original unchanged (immutable)
    expect(w[5][5].type).not.toBe('house_1')
  })
})

describe('countTileType', () => {
  it('counts grass tiles', () => {
    const w = createWorld()
    const count = countTileType(w, 'grass')
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThanOrEqual(WORLD_SIZE * WORLD_SIZE)
  })
})

describe('getTotalPopulation', () => {
  it('returns 0 for fresh world', () => {
    const w = createWorld()
    expect(getTotalPopulation(w)).toBe(0)
  })

  it('sums up populations', () => {
    let w = createWorld()
    w = setTile(w, 0, 0, { population: 10 })
    w = setTile(w, 1, 0, { population: 20 })
    expect(getTotalPopulation(w)).toBe(30)
  })
})

describe('getHappinessAverage', () => {
  it('returns 50 when no populated tiles', () => {
    const w = createWorld()
    expect(getHappinessAverage(w)).toBe(50)
  })

  it('averages happiness of populated tiles', () => {
    let w = createWorld()
    w = setTile(w, 0, 0, { population: 5, happiness: 80 })
    w = setTile(w, 1, 0, { population: 5, happiness: 60 })
    expect(getHappinessAverage(w)).toBe(70)
  })
})

describe('computeRoadType', () => {
  it('returns road_h for isolated road', () => {
    const w = createWorld()
    const w2 = setTile(w, 5, 5, { hasRoad: true })
    expect(computeRoadType(w2, 5, 5)).toBe('road_h')
  })

  it('returns road_v for north-south roads', () => {
    let w = createWorld()
    w = setTile(w, 5, 4, { hasRoad: true })
    w = setTile(w, 5, 5, { hasRoad: true })
    w = setTile(w, 5, 6, { hasRoad: true })
    expect(computeRoadType(w, 5, 5)).toBe('road_v')
  })

  it('returns road_cross for 4-way intersection', () => {
    let w = createWorld()
    for (const [dx, dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) {
      w = setTile(w, 5+dx, 5+dy, { hasRoad: true })
    }
    expect(computeRoadType(w, 5, 5)).toBe('road_cross')
  })
})

describe('updateRoadTiles', () => {
  it('updates adjacent road tile types after adding a road', () => {
    let w = createWorld()
    w = setTile(w, 10, 10, { hasRoad: true, type: 'road_h' })
    w = setTile(w, 11, 10, { hasRoad: true, type: 'road_h' })
    w = updateRoadTiles(w, 10, 10)
    expect(w[10][10].type).toBe('road_h')
  })
})
