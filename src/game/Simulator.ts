import type { Tile, GameStats, GameEvent } from '@/types/game'
import { BUILDING_DEFS, DAYS_PER_SEASON, TAX_RATE_DEFAULT } from './constants'
import { getTotalPopulation, getHappinessAverage, setTile, isInBounds } from './World'

const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const

export function tick(
  world: Tile[][],
  stats: GameStats
): { world: Tile[][]; stats: GameStats; events: GameEvent[] } {
  const events: GameEvent[] = []
  let nextWorld = world
  let nextStats = { ...stats }

  // Advance time
  nextStats.day += 1
  nextStats.timeOfDay = (nextStats.timeOfDay + 1) % 24
  if (nextStats.day % DAYS_PER_SEASON === 0) {
    const idx = SEASONS.indexOf(nextStats.season)
    nextStats.season = SEASONS[(idx + 1) % 4]
    events.push({
      id: `season-${nextStats.day}`,
      message: `🍃 Season changed to ${nextStats.season}!`,
      type: 'info',
      timestamp: Date.now(),
    })
  }

  // Compute power
  let totalPower = 0
  let totalPowerUsage = 0
  for (const col of world) {
    for (const tile of col) {
      const def = BUILDING_DEFS[tile.type]
      if (def) {
        if (def.powerUsage < 0) {
          totalPower += Math.abs(def.powerUsage)
        } else {
          totalPowerUsage += def.powerUsage
        }
      }
    }
  }
  nextStats.power = totalPower
  nextStats.powerUsage = totalPowerUsage
  const hasPower = totalPower >= totalPowerUsage

  // Update each tile
  for (let x = 0; x < nextWorld.length; x++) {
    for (let y = 0; y < nextWorld[x].length; y++) {
      const tile = nextWorld[x][y]
      const def = BUILDING_DEFS[tile.type]
      if (!def) continue

      // Power propagation
      const tilePower = hasPower || def.powerUsage <= 0
      if (tile.hasPower !== tilePower) {
        nextWorld = setTile(nextWorld, x, y, { hasPower: tilePower })
      }

      // Population growth for residential
      if (def.populationCapacity > 0 && tilePower) {
        const hasNearbyRoad = checkNearbyRoad(nextWorld, x, y)
        if (hasNearbyRoad) {
          const happinessFactor = tile.happiness / 100
          const growthRate = 0.1 * happinessFactor
          const newPop = Math.min(
            def.populationCapacity,
            Math.floor(tile.population + growthRate * def.populationCapacity)
          )
          if (newPop !== tile.population) {
            nextWorld = setTile(nextWorld, x, y, { population: newPop })
          }
        }
      }

      // Happiness calc
      if (def.populationCapacity > 0) {
        let happiness = 50
        happiness += def.happinessBonus
        happiness += hasPower ? 10 : -20
        // Proximity to parks/police/hospitals
        happiness += getProximityBonus(nextWorld, x, y)
        happiness = Math.max(0, Math.min(100, happiness))
        if (happiness !== tile.happiness) {
          nextWorld = setTile(nextWorld, x, y, { happiness })
        }
      }
    }
  }

  // Compute income
  const population = getTotalPopulation(nextWorld)
  const incomePerTick = Math.floor(population * stats.taxRate * 10)
  let expensePerTick = 0
  for (const col of nextWorld) {
    for (const tile of col) {
      const def = BUILDING_DEFS[tile.type]
      if (def) expensePerTick += def.upkeep
    }
  }
  nextStats.incomePerTick = incomePerTick
  nextStats.expensePerTick = expensePerTick

  const netIncome = incomePerTick - expensePerTick
  nextStats.money += netIncome
  nextStats.population = population
  nextStats.happiness = getHappinessAverage(nextWorld)
  nextStats.taxRate = TAX_RATE_DEFAULT

  if (nextStats.money < 0) {
    events.push({
      id: `bankrupt-${nextStats.day}`,
      message: '⚠️ City budget is in deficit! Reduce spending or raise taxes.',
      type: 'warning',
      timestamp: Date.now(),
    })
  }

  if (population > 0 && population % 1000 === 0 && population !== stats.population) {
    events.push({
      id: `milestone-${population}`,
      message: `🎉 City reached ${population.toLocaleString()} residents!`,
      type: 'success',
      timestamp: Date.now(),
    })
  }

  if (!hasPower && population > 0) {
    events.push({
      id: `power-${nextStats.day}`,
      message: '⚡ Power shortage! Build a Power Plant.',
      type: 'danger',
      timestamp: Date.now(),
    })
  }

  return { world: nextWorld, stats: nextStats, events }
}

function checkNearbyRoad(world: Tile[][], x: number, y: number): boolean {
  const neighbors = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  for (const [nx, ny] of neighbors) {
    if (!isInBounds(world, nx, ny)) continue
    if (world[nx][ny].hasRoad) return true
  }
  return false
}

function getProximityBonus(world: Tile[][], cx: number, cy: number): number {
  let bonus = 0
  const radius = 4
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      const nx = cx + dx
      const ny = cy + dy
      if (!isInBounds(world, nx, ny)) continue
      const tile = world[nx][ny]
      if (tile.type === 'park') bonus += 3
      if (tile.type === 'tree') bonus += 1
      if (tile.type === 'police') bonus += 2
      if (tile.type === 'hospital') bonus += 4
      if (tile.type === 'fire_station') bonus += 2
      if (tile.type === 'factory') bonus -= 2
      if (tile.type === 'warehouse') bonus -= 1
    }
  }
  return Math.max(-30, Math.min(30, bonus))
}
