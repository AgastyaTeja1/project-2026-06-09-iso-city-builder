export type TileType =
  | 'grass'
  | 'water'
  | 'sand'
  | 'road_h'
  | 'road_v'
  | 'road_cross'
  | 'road_t_n'
  | 'road_t_s'
  | 'road_t_e'
  | 'road_t_w'
  | 'road_corner_ne'
  | 'road_corner_nw'
  | 'road_corner_se'
  | 'road_corner_sw'
  | 'house_1'
  | 'house_2'
  | 'apartment'
  | 'skyscraper'
  | 'shop'
  | 'office'
  | 'mall'
  | 'factory'
  | 'warehouse'
  | 'park'
  | 'tree'
  | 'fire_station'
  | 'police'
  | 'hospital'
  | 'power_plant'

export type ZoneType = 'none' | 'residential' | 'commercial' | 'industrial'

export type ToolType =
  | 'select'
  | 'road'
  | 'bulldoze'
  | 'zone_residential'
  | 'zone_commercial'
  | 'zone_industrial'
  | 'build_house_1'
  | 'build_house_2'
  | 'build_apartment'
  | 'build_skyscraper'
  | 'build_shop'
  | 'build_office'
  | 'build_mall'
  | 'build_factory'
  | 'build_warehouse'
  | 'build_park'
  | 'build_tree'
  | 'build_fire_station'
  | 'build_police'
  | 'build_hospital'
  | 'build_power_plant'

export interface Tile {
  type: TileType
  zone: ZoneType
  elevation: number
  hasRoad: boolean
  hasPower: boolean
  happiness: number
  population: number
  lastUpdated: number
}

export interface WorldCell {
  x: number
  y: number
  tile: Tile
}

export interface GameStats {
  population: number
  money: number
  happiness: number
  power: number
  powerUsage: number
  taxRate: number
  incomePerTick: number
  expensePerTick: number
  day: number
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  timeOfDay: number
}

export interface BuildingDef {
  type: TileType
  name: string
  cost: number
  upkeep: number
  populationCapacity: number
  jobs: number
  powerUsage: number
  happinessBonus: number
  zone: ZoneType
  description: string
}

export interface GameEvent {
  id: string
  message: string
  type: 'info' | 'warning' | 'success' | 'danger'
  timestamp: number
}

export interface SavedGame {
  version: number
  world: Tile[][]
  stats: GameStats
  timestamp: number
}
