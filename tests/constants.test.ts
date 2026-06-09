import { describe, it, expect } from 'vitest'
import { BUILDING_DEFS, WORLD_SIZE, TICK_MS, TILE_W, TILE_H } from '../src/game/constants'

describe('BUILDING_DEFS', () => {
  it('defines required buildings', () => {
    expect(BUILDING_DEFS.house_1).toBeDefined()
    expect(BUILDING_DEFS.road_h).toBeDefined()
    expect(BUILDING_DEFS.power_plant).toBeDefined()
    expect(BUILDING_DEFS.park).toBeDefined()
  })

  it('power_plant has negative powerUsage (generates power)', () => {
    expect(BUILDING_DEFS.power_plant.powerUsage).toBeLessThan(0)
  })

  it('residential buildings have population capacity', () => {
    expect(BUILDING_DEFS.house_1.populationCapacity).toBeGreaterThan(0)
    expect(BUILDING_DEFS.apartment.populationCapacity).toBeGreaterThan(BUILDING_DEFS.house_1.populationCapacity)
    expect(BUILDING_DEFS.skyscraper.populationCapacity).toBeGreaterThan(BUILDING_DEFS.apartment.populationCapacity)
  })

  it('commercial buildings have jobs', () => {
    expect(BUILDING_DEFS.shop.jobs).toBeGreaterThan(0)
    expect(BUILDING_DEFS.mall.jobs).toBeGreaterThan(BUILDING_DEFS.shop.jobs)
  })

  it('factory has negative happiness bonus (pollution)', () => {
    expect(BUILDING_DEFS.factory.happinessBonus).toBeLessThan(0)
  })

  it('park has high happiness bonus', () => {
    expect(BUILDING_DEFS.park.happinessBonus).toBeGreaterThan(10)
  })

  it('hospital has highest happiness bonus', () => {
    expect(BUILDING_DEFS.hospital.happinessBonus).toBeGreaterThanOrEqual(BUILDING_DEFS.park.happinessBonus)
  })

  it('all defs have required fields', () => {
    for (const [key, def] of Object.entries(BUILDING_DEFS)) {
      expect(def.name, `${key}.name`).toBeTruthy()
      expect(def.cost, `${key}.cost`).toBeGreaterThanOrEqual(0)
      expect(def.upkeep, `${key}.upkeep`).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('Constants', () => {
  it('WORLD_SIZE is a positive integer', () => {
    expect(WORLD_SIZE).toBeGreaterThan(0)
    expect(Number.isInteger(WORLD_SIZE)).toBe(true)
  })

  it('TICK_MS is positive', () => {
    expect(TICK_MS).toBeGreaterThan(0)
  })

  it('TILE dimensions are correct ratio', () => {
    expect(TILE_W).toBe(TILE_H * 2)
  })
})
