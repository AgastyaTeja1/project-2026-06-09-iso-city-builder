import { TILE_W, TILE_H } from '@/game/constants'

export interface ScreenPos {
  x: number
  y: number
}

export interface WorldPos {
  x: number
  y: number
}

export function worldToScreen(wx: number, wy: number, offsetX = 0, offsetY = 0): ScreenPos {
  return {
    x: (wx - wy) * (TILE_W / 2) + offsetX,
    y: (wx + wy) * (TILE_H / 2) + offsetY,
  }
}

export function screenToWorld(sx: number, sy: number, offsetX = 0, offsetY = 0): WorldPos {
  const rx = sx - offsetX
  const ry = sy - offsetY
  const wx = (rx / (TILE_W / 2) + ry / (TILE_H / 2)) / 2
  const wy = (ry / (TILE_H / 2) - rx / (TILE_W / 2)) / 2
  return { x: Math.floor(wx), y: Math.floor(wy) }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function formatMoney(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`
  if (Math.abs(amount) >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`
  return `$${amount.toFixed(0)}`
}

export function formatPopulation(pop: number): string {
  if (pop >= 1_000_000) return `${(pop / 1_000_000).toFixed(1)}M`
  if (pop >= 1_000) return `${(pop / 1_000).toFixed(1)}K`
  return String(pop)
}
