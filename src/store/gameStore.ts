import { create } from 'zustand'
import type { Tile, GameStats, ToolType, GameEvent, SavedGame } from '@/types/game'
import { createWorld, setTile, updateRoadTiles } from '@/game/World'
import { BUILDING_DEFS, TICK_MS } from '@/game/constants'
import { tick } from '@/game/Simulator'

interface GameState {
  world: Tile[][]
  stats: GameStats
  selectedTool: ToolType
  showZones: boolean
  speed: 'paused' | 'normal' | 'fast'
  events: GameEvent[]
  zoom: number
  offsetX: number
  offsetY: number

  // Actions
  setTool: (tool: ToolType) => void
  toggleZones: () => void
  setSpeed: (speed: 'paused' | 'normal' | 'fast') => void
  applyTool: (x: number, y: number) => void
  tick: () => void
  setZoom: (zoom: number) => void
  setOffset: (x: number, y: number) => void
  dismissEvent: (id: string) => void
  saveGame: () => void
  loadGame: () => void
  newGame: () => void
}

const DEFAULT_STATS: GameStats = {
  population: 0,
  money: 50000,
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

export const useGameStore = create<GameState>((set, get) => ({
  world: createWorld(),
  stats: { ...DEFAULT_STATS },
  selectedTool: 'road',
  showZones: true,
  speed: 'normal',
  events: [],
  zoom: 1,
  offsetX: 0,
  offsetY: 0,

  setTool: (tool) => set({ selectedTool: tool }),

  toggleZones: () => set((s) => ({ showZones: !s.showZones })),

  setSpeed: (speed) => set({ speed }),

  setZoom: (zoom) => set({ zoom: Math.max(0.4, Math.min(2.5, zoom)) }),

  setOffset: (x, y) => set({ offsetX: x, offsetY: y }),

  dismissEvent: (id) =>
    set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

  applyTool: (x, y) => {
    const { world, stats, selectedTool } = get()
    const tile = world[x]?.[y]
    if (!tile) return

    // Bulldoze
    if (selectedTool === 'bulldoze') {
      const wasRoad = tile.hasRoad
      let nextWorld = setTile(world, x, y, {
        type: 'grass',
        zone: 'none',
        hasRoad: false,
        hasPower: false,
        population: 0,
        happiness: 50,
      })
      if (wasRoad) {
        nextWorld = updateRoadTiles(nextWorld, x, y)
      }
      set({ world: nextWorld })
      return
    }

    // Zoning
    if (selectedTool.startsWith('zone_')) {
      const zone = selectedTool.replace('zone_', '') as 'residential' | 'commercial' | 'industrial'
      if (tile.hasRoad) return
      const nextWorld = setTile(world, x, y, { zone })
      set({ world: nextWorld })
      return
    }

    // Road
    if (selectedTool === 'road') {
      if (tile.type === 'water') return
      const cost = BUILDING_DEFS.road_h.cost
      if (stats.money < cost) {
        set((s) => ({
          events: [
            ...s.events.slice(-9),
            { id: `broke-${Date.now()}`, message: '💸 Not enough funds!', type: 'warning', timestamp: Date.now() },
          ],
        }))
        return
      }
      let nextWorld = setTile(world, x, y, { hasRoad: true, type: 'road_h', zone: 'none' })
      nextWorld = updateRoadTiles(nextWorld, x, y)
      set({ world: nextWorld, stats: { ...stats, money: stats.money - cost } })
      return
    }

    // Buildings
    const buildingKey = selectedTool.replace('build_', '')
    const def = BUILDING_DEFS[buildingKey]
    if (!def) return
    if (tile.type === 'water') return
    if (tile.hasRoad) return
    if (stats.money < def.cost) {
      set((s) => ({
        events: [
          ...s.events.slice(-9),
          { id: `broke-${Date.now()}`, message: '💸 Not enough funds!', type: 'warning', timestamp: Date.now() },
        ],
      }))
      return
    }
    const nextWorld = setTile(world, x, y, {
      type: def.type,
      zone: def.zone,
      hasRoad: false,
      population: 0,
    })
    set({ world: nextWorld, stats: { ...stats, money: stats.money - def.cost } })
  },

  tick: () => {
    const { world, stats, speed } = get()
    if (speed === 'paused') return
    const result = tick(world, stats)
    set((s) => ({
      world: result.world,
      stats: result.stats,
      events: [...s.events, ...result.events].slice(-20),
    }))
  },

  saveGame: () => {
    const { world, stats } = get()
    const save: SavedGame = { version: 1, world, stats, timestamp: Date.now() }
    localStorage.setItem('iso-city-save', JSON.stringify(save))
  },

  loadGame: () => {
    try {
      const raw = localStorage.getItem('iso-city-save')
      if (!raw) return
      const save = JSON.parse(raw) as SavedGame
      if (save.version !== 1) return
      set({ world: save.world, stats: save.stats })
    } catch {
      // invalid save
    }
  },

  newGame: () => {
    set({ world: createWorld(), stats: { ...DEFAULT_STATS }, events: [] })
  },
}))

// Shared interval reference
let tickInterval: ReturnType<typeof setInterval> | null = null

export function startGameLoop(): () => void {
  if (tickInterval) clearInterval(tickInterval)
  const run = () => {
    const { speed, tick: doTick } = useGameStore.getState()
    const interval = speed === 'fast' ? TICK_MS / 3 : TICK_MS
    void interval
    doTick()
  }
  tickInterval = setInterval(run, TICK_MS)
  return () => {
    if (tickInterval) clearInterval(tickInterval)
  }
}
