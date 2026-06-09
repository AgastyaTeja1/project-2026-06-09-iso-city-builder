import { describe, it, expect } from 'vitest'
import { tick } from '../src/game/Simulator'
import { createWorld, setTile } from '../src/game/World'
import type { GameStats } from '../src/types/game'

const DEFAULT_STATS: GameStats = {
  population: 0,
  money: 10000,
  happiness: 50,
  power: 0,
  powerUsage: 0,
  taxRate: 0.08,
  incomePerTick: 0,
  expensePerTick: 0,
  day: 1,
  season: 'spring',
  timeOfDay: 8,
}

describe('tick', () => {
  it('advances the day counter', () => {
    const world = createWorld()
    const { stats } = tick(world, DEFAULT_STATS)
    expect(stats.day).toBe(2)
  })

  it('advances timeOfDay', () => {
    const world = createWorld()
    const { stats } = tick(world, DEFAULT_STATS)
    expect(stats.timeOfDay).toBe(9)
  })

  it('wraps timeOfDay at 24', () => {
    const world = createWorld()
    const s = { ...DEFAULT_STATS, timeOfDay: 23 }
    const { stats } = tick(world, s)
    expect(stats.timeOfDay).toBe(0)
  })

  it('changes season after DAYS_PER_SEASON days', () => {
    let world = createWorld()
    let stats = { ...DEFAULT_STATS, day: 29 }
    const result = tick(world, stats)
    expect(result.stats.season).toBe('summer')
    expect(result.events.some((e) => e.message.includes('summer'))).toBe(true)
  })

  it('emits power shortage event when power < usage', () => {
    let world = createWorld()
    world = setTile(world, 5, 5, { type: 'house_1', zone: 'residential', population: 10, happiness: 50, hasRoad: false, hasPower: false, elevation: 0, lastUpdated: 0 })
    const { events } = tick(world, DEFAULT_STATS)
    expect(events.some((e) => e.type === 'danger' && e.message.includes('Power'))).toBe(true)
  })

  it('computes power correctly with power plant', () => {
    let world = createWorld()
    world = setTile(world, 2, 2, {
      type: 'power_plant',
      zone: 'industrial',
      population: 0,
      happiness: 50,
      hasRoad: false,
      hasPower: false,
      elevation: 0,
      lastUpdated: 0,
    })
    const { stats } = tick(world, DEFAULT_STATS)
    expect(stats.power).toBeGreaterThan(0)
  })

  it('deducts upkeep from budget', () => {
    let world = createWorld()
    world = setTile(world, 3, 3, {
      type: 'house_1',
      zone: 'residential',
      population: 0,
      happiness: 50,
      hasRoad: false,
      hasPower: false,
      elevation: 0,
      lastUpdated: 0,
    })
    const { stats } = tick(world, { ...DEFAULT_STATS, population: 0 })
    expect(stats.expensePerTick).toBeGreaterThan(0)
  })

  it('returns updated world reference', () => {
    const world = createWorld()
    const { world: newWorld } = tick(world, DEFAULT_STATS)
    expect(newWorld).toBeDefined()
    expect(Array.isArray(newWorld)).toBe(true)
  })
})
